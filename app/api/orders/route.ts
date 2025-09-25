import { NextRequest, NextResponse } from 'next/server'

interface OrderItem {
  id: number
  name: string
  price: string
  image: string
  description: string
  quantity: number
}

interface OrderData {
  items: OrderItem[]
  customer: {
    email: string
    name: string
    address?: string
    city?: string
    state?: string
    zip?: string
    country?: string
  }
  total: number
  paymentReference: string
}

export async function POST(request: NextRequest) {
  try {
    const { items, customer, total, paymentReference }: OrderData = await request.json()

    // Get Printful API key from environment
    const printfulApiKey = process.env.PRINTFUL_API_KEY
    if (!printfulApiKey) {
      return NextResponse.json({ error: 'Printful API key not configured' }, { status: 500 })
    }

    // Get store ID from environment or use default
    const storeId = process.env.PRINTFUL_STORE_ID || '16872084'

    // Transform cart items to Printful order format
    const orderItems = items.map(item => {
      // Extract variant ID from item - in a real implementation, you'd need to map product IDs to Printful variant IDs
      // For now, we'll use a placeholder approach
      return {
        variant_id: item.id, // This needs to be the actual Printful variant ID
        quantity: item.quantity,
        name: item.name,
        retail_price: parseFloat(item.price.replace('$', '')),
        files: [], // Printful will handle file uploads separately if needed
      }
    })

    // Create Printful order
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
      external_id: paymentReference, // Link to Paystack payment reference
    }

    const printfulResponse = await fetch(`https://api.printful.com/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${printfulApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(printfulOrderData),
    })

    const printfulResult = await printfulResponse.json()

    if (!printfulResponse.ok) {
      console.error('Printful order creation failed:', printfulResult)
      return NextResponse.json({
        error: 'Failed to create order with Printful',
        details: printfulResult
      }, { status: 500 })
    }

    // Save order to Firebase for tracking
    try {
      const { doc, setDoc } = await import('firebase/firestore')
      const { db } = await import('@/lib/firebase')

      await setDoc(doc(db, 'orders', paymentReference), {
        printfulOrder: printfulResult,
        customer,
        items,
        total,
        paymentReference,
        status: 'ordered',
        createdAt: new Date(),
      })
    } catch (firebaseError) {
      console.error('Failed to save order to Firebase:', firebaseError)
      // Don't fail the request if Firebase save fails
    }

    return NextResponse.json({
      success: true,
      order: printfulResult,
      message: 'Order created successfully'
    })

  } catch (error) {
    console.error('Order creation error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}