import { NextRequest, NextResponse } from 'next/server'
import { authorizeCharge, getPayment, savePayment } from '@/lib/flutterwave'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { chargeId, reference, type, pin, otp, address } = body

    if (!chargeId || !reference || !type) {
      return NextResponse.json(
        { error: 'chargeId, reference, and authorization type are required' },
        { status: 400 }
      )
    }

    const chargeResult = await authorizeCharge({
      chargeId,
      reference,
      type,
      pin,
      otp,
      address,
    })

    // Update stored payment if available
    try {
      const stored = await getPayment(reference)
      if (stored) {
        if (chargeResult.nextAction.type === 'succeeded') {
          stored.status = 'succeeded'
        } else if (chargeResult.nextAction.type === 'failed') {
          stored.status = 'failed'
        }
        await savePayment(stored)
      }
    } catch (saveError) {
      console.warn('Could not update payment in database:', saveError)
    }

    return NextResponse.json({
      success: true,
      reference,
      chargeId: chargeResult.chargeId,
      status: chargeResult.status,
      nextAction: chargeResult.nextAction,
    })
  } catch (error: any) {
    console.error('Flutterwave v4 authorize error:', error)
    return NextResponse.json(
      {
        error: error?.message || 'Failed to authorize payment',
      },
      { status: 500 }
    )
  }
}
