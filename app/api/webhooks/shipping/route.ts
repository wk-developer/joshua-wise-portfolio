import { NextRequest, NextResponse } from 'next/server'
import { createHmac, timingSafeEqual } from 'crypto'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { sendShippingUpdateEmail, type ShipmentInfo } from '@/lib/email'

function verifyPrintifySignature(rawBody: string, headerSig: string | null, secret: string): boolean {
  if (!headerSig) return false
  const cleaned = headerSig.replace(/^sha256=/i, '').trim()
  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex')
  try {
    return timingSafeEqual(Buffer.from(cleaned, 'hex'), Buffer.from(expected, 'hex'))
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text()
    const webhookSecret = (process.env.SHIPPING_WEBHOOK_SECRET || '').trim()
    const pfySig = request.headers.get('x-pfy-signature')

    // Optional HMAC verification when SHIPPING_WEBHOOK_SECRET is configured for Printify
    if (webhookSecret && pfySig && !verifyPrintifySignature(rawBody, pfySig, webhookSecret)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 })
    }

    const body = JSON.parse(rawBody || '{}')
    const origin = request.nextUrl.origin || undefined

    let paymentReference = ''
    let eventType: 'shipped' | 'delivered' = 'shipped'
    const incomingShipments: ShipmentInfo[] = []

    // Case A: Printify webhook (`order:shipment:created` or `order:shipment:delivered`)
    if (body?.topic && String(body.topic).startsWith('order:shipment:')) {
      eventType = String(body.topic).includes('delivered') ? 'delivered' : 'shipped'
      const orderData = body?.resource?.data || {}
      const rawExternal = String(orderData.label || orderData.external_id || '')
      // In /api/orders, label = paymentReference and external_id = `${paymentReference}-${shopId}`
      paymentReference = orderData.label
        ? String(orderData.label)
        : rawExternal.replace(/-\d+$/, '')

      if (Array.isArray(orderData.shipments)) {
        for (const sh of orderData.shipments) {
          if (sh?.number) {
            incomingShipments.push({
              carrier: sh.carrier || 'Carrier',
              trackingNumber: String(sh.number),
              trackingUrl: sh.url || undefined,
              deliveredAt: sh.delivered_at || (eventType === 'delivered' ? new Date().toISOString() : null),
            })
          }
        }
      } else if (orderData?.carrier && (orderData?.number || orderData?.tracking_number)) {
        incomingShipments.push({
          carrier: orderData.carrier,
          trackingNumber: String(orderData.number || orderData.tracking_number),
          trackingUrl: orderData.url || orderData.tracking_url || undefined,
          deliveredAt: eventType === 'delivered' ? new Date().toISOString() : null,
        })
      }
    }
    // Case B: Printful webhook (`package_shipped`)
    else if (body?.type === 'package_shipped' && body?.data) {
      eventType = 'shipped'
      paymentReference = String(body.data.order?.external_id || '')
      const sh = body.data.shipment
      if (sh?.tracking_number) {
        incomingShipments.push({
          carrier: sh.carrier || sh.service || 'Carrier',
          trackingNumber: String(sh.tracking_number),
          trackingUrl: sh.tracking_url || undefined,
          shippedAt: sh.shipment_date || undefined,
        })
      }
    } else {
      return NextResponse.json({ received: true, ignored: true })
    }

    if (!paymentReference || incomingShipments.length === 0) {
      return NextResponse.json({ received: true, skipped: 'Missing order reference or shipment' })
    }

    const orderRef = doc(db, 'orders', paymentReference)
    const snap = await getDoc(orderRef)
    if (!snap.exists()) {
      return NextResponse.json({ received: true, skipped: 'Order not found in database' })
    }

    const order = snap.data() as any
    const existingShipments: ShipmentInfo[] = Array.isArray(order.shipments)
      ? [...order.shipments]
      : []
    const emailedKeys: string[] = Array.isArray(order.emailedTrackingNumbers)
      ? [...order.emailedTrackingNumbers]
      : []

    const shipmentsToEmail: ShipmentInfo[] = []

    for (const inc of incomingShipments) {
      const idx = existingShipments.findIndex((s) => s.trackingNumber === inc.trackingNumber)
      if (idx >= 0) {
        existingShipments[idx] = { ...existingShipments[idx], ...inc }
      } else {
        existingShipments.push(inc)
      }

      const dedupeKey = `${eventType}:${inc.trackingNumber}`
      if (!emailedKeys.includes(dedupeKey)) {
        emailedKeys.push(dedupeKey)
        shipmentsToEmail.push(inc)
      }
    }

    const nextStatus =
      eventType === 'delivered' && existingShipments.every((s) => Boolean(s.deliveredAt))
        ? 'delivered'
        : 'shipped'

    await updateDoc(orderRef, {
      status: nextStatus,
      shipments: JSON.parse(JSON.stringify(existingShipments)),
      emailedTrackingNumbers: emailedKeys,
      updatedAtIso: new Date().toISOString(),
    })

    const customerEmail = (order.customer?.email || '').trim()
    if (customerEmail && shipmentsToEmail.length > 0) {
      for (const shipment of shipmentsToEmail) {
        await sendShippingUpdateEmail({
          to: customerEmail,
          customerName: order.customer?.name || 'Customer',
          reference: paymentReference,
          event: eventType,
          shipment,
          siteUrl: origin,
        })
      }
    }

    return NextResponse.json({ received: true, emailed: shipmentsToEmail.length })
  } catch (error: any) {
    console.error('Shipping webhook error:', error)
    return NextResponse.json(
      { error: error?.message || 'Webhook processing error' },
      { status: 500 }
    )
  }
}
