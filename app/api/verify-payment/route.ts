import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const reference = searchParams.get('reference')

  if (!reference) {
    return NextResponse.json({ error: 'Payment reference is required' }, { status: 400 })
  }

  try {
    // Verify payment with Paystack
    const paystackSecretKey = process.env.PAYSTACK_SECRET_KEY

    if (!paystackSecretKey) {
      return NextResponse.json({ error: 'Paystack secret key not configured' }, { status: 500 })
    }

    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        'Authorization': `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return NextResponse.json({
        success: false,
        error: 'Payment verification failed',
        details: data
      }, { status: response.status })
    }

    // Check if payment was successful
    if (data.data.status === 'success') {
      return NextResponse.json({
        success: true,
        payment: data.data
      })
    } else {
      return NextResponse.json({
        success: false,
        error: 'Payment not successful',
        status: data.data.status
      })
    }

  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}