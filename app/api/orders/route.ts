import { NextRequest, NextResponse } from 'next/server'
import { sendOrderConfirmationEmail } from '@/lib/email'

interface OrderItem {
  id: number | string
  name: string
  price: string
  image: string
  description: string
  quantity: number
  source?: 'printful' | 'printify' | 'digital'
  shopId?: number | string
  productId?: string | number
  variantId?: number | string
}

interface OrderData {
  items: OrderItem[]
  customer: {
    email: string
    name: string
    phone?: string
    address?: string
    city?: string
    state?: string
    zip?: string
    country?: string
  }
  total: number
  paymentReference: string
}

function splitCustomerName(fullName: string) {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean)
  const firstName = parts[0] || 'Customer'
  const lastName = parts.slice(1).join(' ') || firstName
  return { firstName, lastName }
}

export async function POST(request: NextRequest) {
  try {
    const { items, customer, total, paymentReference }: OrderData = await request.json()

    const digitalItems = items.filter(
      (item) => item.source === 'digital' || String(item.id).startsWith('digital-')
    )
    const printifyItems = items.filter(
      (item) => item.source === 'printify' || String(item.id).startsWith('printify-')
    )
    const printfulItems = items.filter(
      (item) =>
        item.source !== 'digital' &&
        !String(item.id).startsWith('digital-') &&
        item.source !== 'printify' &&
        !String(item.id).startsWith('printify-')
    )

    let printifyResults: any[] = []
    let printfulResult: any = null

    // 1. Fulfill Printify items if present
    if (printifyItems.length > 0) {
      const printifyApiKey = (process.env.PRINTIFY_API || process.env.PRINTIFY_API_KEY || '').trim()
      if (!printifyApiKey) {
        return NextResponse.json({ error: 'Printify API key not configured' }, { status: 500 })
      }

      const printifyHeaders = {
        Authorization: `Bearer ${printifyApiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'WiseKingPortfolio/1.0',
      }

      // Resolve fallback shopId if any item is missing shopId
      let fallbackShopId: number | string | undefined
      if (printifyItems.some((i) => !i.shopId)) {
        const shopsRes = await fetch('https://api.printify.com/v1/shops.json', {
          headers: printifyHeaders,
        })
        if (shopsRes.ok) {
          const shops = await shopsRes.json()
          if (Array.isArray(shops) && shops.length > 0) {
            fallbackShopId = shops[0].id
          }
        }
      }

      const itemsByShop = new Map<string, OrderItem[]>()
      for (const item of printifyItems) {
        const shopKey = String(item.shopId || fallbackShopId || '')
        if (!shopKey) {
          return NextResponse.json({ error: 'No Printify shop ID available for order' }, { status: 500 })
        }
        const existing = itemsByShop.get(shopKey) || []
        existing.push(item)
        itemsByShop.set(shopKey, existing)
      }

      const { firstName, lastName } = splitCustomerName(customer.name)

      for (const [shopId, shopItems] of itemsByShop.entries()) {
        const printifyOrderPayload = {
          external_id: `${paymentReference}-${shopId}`,
          label: paymentReference,
          line_items: shopItems.map((item) => ({
            product_id: String(item.productId || String(item.id).replace(/^printify-/, '')),
            variant_id: Number(item.variantId),
            quantity: item.quantity,
          })),
          shipping_method: 1,
          is_printify_express: false,
          send_shipping_notification: true,
          address_to: {
            first_name: firstName,
            last_name: lastName,
            email: customer.email,
            phone: customer.phone || '',
            country: (customer.country || 'NG').toUpperCase(),
            region: customer.state || '',
            address1: customer.address || '',
            city: customer.city || '',
            zip: customer.zip || '',
          },
        }

        const printifyRes = await fetch(
          `https://api.printify.com/v1/shops/${shopId}/orders.json`,
          {
            method: 'POST',
            headers: printifyHeaders,
            body: JSON.stringify(printifyOrderPayload),
          }
        )

        const result = await printifyRes.json()
        if (!printifyRes.ok) {
          console.error('Printify order creation failed:', result)
          return NextResponse.json(
            {
              error: 'Failed to create order with Printify',
              details: result,
            },
            { status: 500 }
          )
        }

        printifyResults.push({
          shopId,
          orderId: result.id,
          status: result.status || 'pending',
          raw: result,
        })
      }
    }

    // 2. Fulfill Printful items if present
    if (printfulItems.length > 0) {
      const printfulApiKey = (process.env.PRINTFUL_API_KEY || process.env.PRINTFUL_COLLECTION_API || '').trim()
      if (!printfulApiKey) {
        return NextResponse.json({ error: 'Printful API key not configured' }, { status: 500 })
      }

      const orderItems = printfulItems.map((item) => ({
        sync_variant_id: Number(item.variantId || item.id),
        quantity: item.quantity,
        name: item.name,
        retail_price: (parseFloat(item.price.replace('$', '')) || 0).toFixed(2),
      }))

      const printfulOrderData = {
        recipient: {
          name: customer.name,
          email: customer.email,
          address1: customer.address || '',
          city: customer.city || '',
          state_code: customer.state || '',
          country_code: customer.country || 'US',
          zip: customer.zip || '',
        },
        items: orderItems,
        retail_costs: {
          currency: 'USD',
          subtotal: total,
          total: total,
        },
        external_id: paymentReference, // Link to Flutterwave payment reference
      }

      const printfulResponse = await fetch('https://api.printful.com/orders', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${printfulApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(printfulOrderData),
      })

      printfulResult = await printfulResponse.json()

      if (!printfulResponse.ok) {
        console.error('Printful order creation failed:', printfulResult)
        return NextResponse.json(
          {
            error: 'Failed to create order with Printful',
            details: printfulResult,
          },
          { status: 500 }
        )
      }
    }

    // Save order to Firebase for tracking (strip any undefined values for Firestore safety)
    const origin = request.nextUrl.origin || undefined
    try {
      const { doc, setDoc } = await import('firebase/firestore')
      const { db } = await import('@/lib/firebase')

      const hasPhysicalItems = printifyItems.length > 0 || printfulItems.length > 0
      const orderRecord = JSON.parse(
        JSON.stringify({
          printifyOrders: printifyResults,
          printfulOrder: printfulResult,
          printfulOrderId: printfulResult?.result?.id || null,
          digitalItems,
          hasDigitalItems: digitalItems.length > 0,
          hasPhysicalItems,
          customer,
          customerEmailLower: (customer?.email || '').trim().toLowerCase(),
          items,
          total,
          paymentReference,
          status: hasPhysicalItems ? 'ordered' : 'delivered',
          shipments: [],
          emailedTrackingNumbers: [],
          createdAtIso: new Date().toISOString(),
        })
      )

      await setDoc(doc(db, 'orders', paymentReference), {
        ...orderRecord,
        createdAt: new Date(),
      })
    } catch (firebaseError) {
      console.error('Failed to save order to Firebase:', firebaseError)
    }

    // Send instant order confirmation email with live tracking link
    if (customer?.email) {
      try {
        await sendOrderConfirmationEmail({
          to: customer.email.trim(),
          customerName: customer.name || 'Customer',
          reference: paymentReference,
          items: items.map((i) => ({
            name: i.name,
            price: i.price,
            quantity: i.quantity,
            source: i.source,
          })),
          usdTotal: total,
          shippingAddress: {
            address: customer.address,
            city: customer.city,
            state: customer.state,
            zip: customer.zip,
            country: customer.country,
          },
          siteUrl: origin,
        })
      } catch (emailError) {
        console.error('Order confirmation email failed:', emailError)
      }
    }

    return NextResponse.json({
      success: true,
      reference: paymentReference,
      order: printifyResults.length > 0 ? printifyResults : printfulResult,
      message: 'Order created successfully',
    })
  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json(
      {
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
