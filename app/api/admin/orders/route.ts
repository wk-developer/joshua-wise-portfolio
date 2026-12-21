import { NextRequest, NextResponse } from 'next/server'
import { getAdminDb, verifyAdminRequest } from '@/lib/firebase-admin'
import { sendShippingUpdateEmail, type ShipmentInfo } from '@/lib/email'

export const dynamic = 'force-dynamic'

const VALID_STATUSES = ['ordered', 'production', 'shipped', 'delivered', 'canceled'] as const

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const adminDb = getAdminDb()
    const snapshot = await adminDb.collection('orders').get()

    const orders = snapshot.docs.map((docSnap) => {
      const data = docSnap.data() as any
      const createdAt =
        data.createdAtIso ||
        (data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : null)

      return {
        id: docSnap.id,
        reference: data.paymentReference || docSnap.id,
        status: data.status || 'ordered',
        total: Number(data.total || 0),
        hasPhysicalItems: Boolean(data.hasPhysicalItems ?? (data.printifyOrders?.length || data.printfulOrder)),
        hasDigitalItems: Boolean(data.hasDigitalItems),
        customer: {
          name: data.customer?.name || 'Customer',
          email: data.customer?.email || '',
          phone: data.customer?.phone || '',
          address: data.customer?.address || '',
          city: data.customer?.city || '',
          state: data.customer?.state || '',
          zip: data.customer?.zip || '',
          country: data.customer?.country || '',
        },
        items: Array.isArray(data.items)
          ? data.items.map((item: any) => ({
              id: item.id,
              name: item.name,
              price: item.price,
              image: item.image,
              quantity: item.quantity,
              source: item.source,
            }))
          : [],
        shipments: Array.isArray(data.shipments) ? data.shipments : [],
        createdAt,
      }
    })

    // Sort newest first
    orders.sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : 0
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : 0
      return tb - ta
    })

    const totalRevenue = orders
      .filter((o) => o.status !== 'canceled')
      .reduce((sum, o) => sum + (Number.isFinite(o.total) ? o.total : 0), 0)

    const stats = {
      totalOrders: orders.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      pendingOrders: orders.filter((o) => o.status === 'ordered' || o.status === 'production').length,
      shippedOrders: orders.filter((o) => o.status === 'shipped').length,
      deliveredOrders: orders.filter((o) => o.status === 'delivered').length,
    }

    return NextResponse.json({ ok: true, orders, stats })
  } catch (error: any) {
    console.error('[Admin Orders GET] Error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to load orders' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await verifyAdminRequest(request)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await request.json()
    const { reference, status, shipment, notifyCustomer } = body

    if (!reference) {
      return NextResponse.json({ error: 'Order reference is required' }, { status: 400 })
    }

    if (status && !VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 })
    }

    const adminDb = getAdminDb()
    const orderRef = adminDb.collection('orders').doc(String(reference))
    const snap = await orderRef.get()

    if (!snap.exists) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const existing = snap.data() as any
    const updates: Record<string, any> = {
      updatedAtIso: new Date().toISOString(),
      updatedBy: auth.admin.email,
    }

    if (status) {
      updates.status = status
    }

    let shipments: ShipmentInfo[] = Array.isArray(existing.shipments) ? [...existing.shipments] : []
    let addedOrUpdatedShipment: ShipmentInfo | null = null

    if (shipment?.trackingNumber) {
      const incoming: ShipmentInfo = {
        carrier: String(shipment.carrier || 'Carrier').trim(),
        trackingNumber: String(shipment.trackingNumber).trim(),
        trackingUrl: shipment.trackingUrl ? String(shipment.trackingUrl).trim() : undefined,
        shippedAt: shipment.shippedAt || new Date().toISOString(),
        deliveredAt: status === 'delivered' ? new Date().toISOString() : null,
      }

      const idx = shipments.findIndex((s) => s.trackingNumber === incoming.trackingNumber)
      if (idx >= 0) {
        shipments[idx] = { ...shipments[idx], ...incoming }
      } else {
        shipments.push(incoming)
      }

      updates.shipments = JSON.parse(JSON.stringify(shipments))
      if (!status) {
        updates.status = 'shipped'
      }
      addedOrUpdatedShipment = incoming
    }

    await orderRef.update(updates)

    let emailSent = false
    const customerEmail = (existing.customer?.email || '').trim()
    const finalStatus = updates.status || existing.status
    const shipmentForEmail = addedOrUpdatedShipment || shipments[shipments.length - 1]

    if (notifyCustomer && customerEmail && shipmentForEmail && (finalStatus === 'shipped' || finalStatus === 'delivered')) {
      const emailRes = await sendShippingUpdateEmail({
        to: customerEmail,
        customerName: existing.customer?.name || 'Customer',
        reference: String(reference),
        event: finalStatus === 'delivered' ? 'delivered' : 'shipped',
        shipment: shipmentForEmail,
        siteUrl: request.nextUrl.origin || undefined,
      })
      emailSent = emailRes.sent
    }

    return NextResponse.json({
      ok: true,
      reference,
      status: finalStatus,
      shipments,
      emailSent,
    })
  } catch (error: any) {
    console.error('[Admin Orders PATCH] Error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to update order' },
      { status: 500 }
    )
  }
}
