import { NextRequest, NextResponse } from 'next/server'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { ShipmentInfo } from '@/lib/email'

export const dynamic = 'force-dynamic'

type TrackingStage = 'ordered' | 'production' | 'shipped' | 'delivered' | 'canceled'

function stageRank(stage: TrackingStage): number {
  switch (stage) {
    case 'canceled':
      return -1
    case 'ordered':
      return 0
    case 'production':
      return 1
    case 'shipped':
      return 2
    case 'delivered':
      return 3
  }
}

function mapPrintifyStatus(status: string | undefined, shipments: ShipmentInfo[]): TrackingStage {
  const s = (status || '').toLowerCase()
  if (s === 'canceled' || s === 'cancelled') return 'canceled'
  if (shipments.length > 0 && shipments.every((sh) => Boolean(sh.deliveredAt))) return 'delivered'
  if (shipments.length > 0 || s === 'fulfilled' || s === 'partially-fulfilled') return 'shipped'
  if (s === 'in-production' || s === 'sending-to-production') return 'production'
  return 'ordered'
}

function mapPrintfulStatus(status: string | undefined, shipments: ShipmentInfo[]): TrackingStage {
  const s = (status || '').toLowerCase()
  if (s === 'canceled' || s === 'failed') return 'canceled'
  if (shipments.length > 0 && shipments.every((sh) => Boolean(sh.deliveredAt))) return 'delivered'
  if (shipments.length > 0 || s === 'fulfilled' || s === 'partial') return 'shipped'
  if (s === 'inprocess') return 'production'
  return 'ordered'
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const ref = (searchParams.get('ref') || searchParams.get('reference') || '').trim()
  const email = (searchParams.get('email') || '').trim().toLowerCase()

  if (!ref || !email) {
    return NextResponse.json(
      { error: 'Both your Order Reference and Email Address are required to view tracking.' },
      { status: 400 }
    )
  }

  try {
    const orderRef = doc(db, 'orders', ref)
    const snap = await getDoc(orderRef)

    if (!snap.exists()) {
      return NextResponse.json(
        { error: 'No order found matching that Order Reference.' },
        { status: 404 }
      )
    }

    const order = snap.data() as any
    const storedEmail = (order.customerEmailLower || order.customer?.email || '').trim().toLowerCase()

    if (!storedEmail || storedEmail !== email) {
      return NextResponse.json(
        { error: 'The email address provided does not match this order.' },
        { status: 403 }
      )
    }

    const liveShipments: ShipmentInfo[] = Array.isArray(order.shipments) ? [...order.shipments] : []
    const stages: TrackingStage[] = []

    const mergeShipment = (incoming: ShipmentInfo) => {
      if (!incoming.trackingNumber) return
      const existingIdx = liveShipments.findIndex(
        (s) => s.trackingNumber === incoming.trackingNumber
      )
      if (existingIdx >= 0) {
        liveShipments[existingIdx] = {
          ...liveShipments[existingIdx],
          ...incoming,
        }
      } else {
        liveShipments.push(incoming)
      }
    }

    // 1. Poll live Printify status & shipments if Printify orders exist
    const printifyOrders = Array.isArray(order.printifyOrders) ? order.printifyOrders : []
    const printifyApiKey = (process.env.PRINTIFY_API || process.env.PRINTIFY_API_KEY || '').trim()

    if (printifyOrders.length > 0 && printifyApiKey) {
      const printifyHeaders = {
        Authorization: `Bearer ${printifyApiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'WiseKingPortfolio/1.0',
      }

      for (const po of printifyOrders) {
        const shopId = po?.shopId
        const orderId = po?.orderId || po?.id
        if (!shopId || !orderId) continue

        try {
          const pfyRes = await fetch(
            `https://api.printify.com/v1/shops/${shopId}/orders/${orderId}.json`,
            {
              headers: printifyHeaders,
              cache: 'no-store',
            }
          )
          if (pfyRes.ok) {
            const pfyData = await pfyRes.json()
            const pfyShipments: ShipmentInfo[] = Array.isArray(pfyData?.shipments)
              ? pfyData.shipments
                  .filter((sh: any) => sh?.number)
                  .map((sh: any) => ({
                    carrier: sh.carrier || 'Carrier',
                    trackingNumber: String(sh.number),
                    trackingUrl: sh.url || undefined,
                    deliveredAt: sh.delivered_at || null,
                  }))
              : []

            pfyShipments.forEach(mergeShipment)
            stages.push(mapPrintifyStatus(pfyData?.status, pfyShipments))
          }
        } catch (pfyErr) {
          console.warn('Could not poll live Printify order:', pfyErr)
        }
      }
    }

    // 2. Poll live Printful status & shipments if a Printful order exists
    const printfulOrderId = order.printfulOrderId || order.printfulOrder?.result?.id
    const printfulApiKey = (
      process.env.PRINTFUL_API_KEY ||
      process.env.PRINTFUL_COLLECTION_API ||
      ''
    ).trim()

    if ((printfulOrderId || order.printfulOrder) && printfulApiKey) {
      try {
        const lookupPath = printfulOrderId
          ? `https://api.printful.com/orders/${printfulOrderId}`
          : `https://api.printful.com/orders/@${encodeURIComponent(ref)}`

        const pflRes = await fetch(lookupPath, {
          headers: {
            Authorization: `Bearer ${printfulApiKey}`,
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        })

        if (pflRes.ok) {
          const pflData = await pflRes.json()
          const result = pflData?.result
          const pflShipments: ShipmentInfo[] = Array.isArray(result?.shipments)
            ? result.shipments
                .filter((sh: any) => sh?.tracking_number)
                .map((sh: any) => ({
                  carrier: sh.carrier || sh.service || 'Carrier',
                  trackingNumber: String(sh.tracking_number),
                  trackingUrl: sh.tracking_url || undefined,
                  shippedAt: sh.ship_date || undefined,
                }))
            : []

          pflShipments.forEach(mergeShipment)
          stages.push(mapPrintfulStatus(result?.status, pflShipments))
        }
      } catch (pflErr) {
        console.warn('Could not poll live Printful order:', pflErr)
      }
    }

    // 3. Determine overall stage
    const hasPhysical =
      order.hasPhysicalItems !== undefined
        ? Boolean(order.hasPhysicalItems)
        : printifyOrders.length > 0 || Boolean(order.printfulOrder)

    let stage: TrackingStage = (order.status as TrackingStage) || (hasPhysical ? 'ordered' : 'delivered')

    if (!hasPhysical) {
      stage = 'delivered'
    } else if (stages.length > 0) {
      // Pick highest achieved progress stage (unless all are canceled)
      if (stages.every((st) => st === 'canceled')) {
        stage = 'canceled'
      } else {
        const activeStages = stages.filter((st) => st !== 'canceled')
        stage = activeStages.reduce(
          (best, cur) => (stageRank(cur) > stageRank(best) ? cur : best),
          stage === 'canceled' ? 'ordered' : stage
        )
      }
    } else if (liveShipments.length > 0) {
      stage = liveShipments.every((s) => Boolean(s.deliveredAt)) ? 'delivered' : 'shipped'
    }

    // Persist updated shipments/status to Firestore if changed
    try {
      const cleanShipments = JSON.parse(JSON.stringify(liveShipments))
      if (
        stage !== order.status ||
        JSON.stringify(cleanShipments) !== JSON.stringify(order.shipments || [])
      ) {
        await updateDoc(orderRef, {
          status: stage,
          shipments: cleanShipments,
          lastCheckedAt: new Date().toISOString(),
        })
      }
    } catch (updateErr) {
      console.warn('Could not persist tracking update:', updateErr)
    }

    return NextResponse.json({
      success: true,
      order: {
        reference: order.paymentReference || ref,
        stage,
        hasPhysicalItems: hasPhysical,
        hasDigitalItems: Boolean(order.hasDigitalItems),
        createdAt: order.createdAtIso || null,
        total: order.total || 0,
        customer: {
          name: order.customer?.name || 'Customer',
          city: order.customer?.city || '',
          state: order.customer?.state || '',
          country: order.customer?.country || '',
        },
        items: Array.isArray(order.items)
          ? order.items.map((item: any) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              image: item.image,
              quantity: item.quantity,
              source: item.source,
            }))
          : [],
        shipments: liveShipments,
        checkedAt: new Date().toISOString(),
      },
    })
  } catch (error: any) {
    console.error('Order tracking lookup error:', error)
    return NextResponse.json(
      { error: 'Unable to retrieve tracking details right now. Please try again.' },
      { status: 500 }
    )
  }
}
