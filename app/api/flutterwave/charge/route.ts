import { NextRequest, NextResponse } from 'next/server'
import {
  createCardCharge,
  createReference,
  savePayment,
  PaymentCustomer,
  PaymentItem,
} from '@/lib/flutterwave'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer, card, amount, items, redirectUrl } = body

    if (!customer?.name || !customer?.email || !customer?.phone) {
      return NextResponse.json(
        { error: 'Name, email, and phone number are required' },
        { status: 400 }
      )
    }

    if (!card?.number || !card?.expiryMonth || !card?.expiryYear || !card?.cvv) {
      return NextResponse.json(
        { error: 'Complete card details (number, expiry, CVV) are required' },
        { status: 400 }
      )
    }

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid payment amount' }, { status: 400 })
    }

    const reference = createReference()
    const origin = request.nextUrl.origin || 'https://wiseking.me'
    const finalRedirectUrl = redirectUrl || `${origin}/payment?reference=${reference}`

    const chargeResult = await createCardCharge({
      reference,
      amount: Math.round(amount),
      customer: customer as PaymentCustomer,
      card: {
        number: card.number,
        expiryMonth: card.expiryMonth,
        expiryYear: card.expiryYear,
        cvv: card.cvv,
        cardholderName: card.cardholderName || customer.name,
      },
      redirectUrl: finalRedirectUrl,
    })

    // Save initial payment state to Firestore
    try {
      await savePayment({
        reference,
        chargeId: chargeResult.chargeId,
        amount: Math.round(amount),
        currency: 'NGN',
        usdTotal: Number(body.usdTotal || 0),
        customer: customer as PaymentCustomer,
        items: (items || []) as PaymentItem[],
        status: chargeResult.nextAction.type === 'succeeded' ? 'succeeded' : 'pending',
        createdAt: new Date().toISOString(),
      })
    } catch (saveError) {
      console.warn('Could not save payment to database:', saveError)
    }

    return NextResponse.json({
      success: true,
      reference,
      chargeId: chargeResult.chargeId,
      status: chargeResult.status,
      nextAction: chargeResult.nextAction,
    })
  } catch (error: any) {
    console.error('Flutterwave v4 card charge error:', error)
    return NextResponse.json(
      {
        error: error?.message || 'Failed to process card charge',
      },
      { status: 500 }
    )
  }
}
