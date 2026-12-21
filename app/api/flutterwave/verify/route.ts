import { NextRequest, NextResponse } from 'next/server'
import { fetchCharge, getPayment, nextActionFromCharge, savePayment } from '@/lib/flutterwave'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const chargeId = searchParams.get('chargeId') || searchParams.get('charge_id')
  const reference = searchParams.get('reference')

  if (!chargeId && !reference) {
    return NextResponse.json(
      { error: 'chargeId or reference is required' },
      { status: 400 }
    )
  }

  try {
    let chargeData: any = null
    let targetChargeId: string | null | undefined = chargeId

    if (!targetChargeId && reference) {
      const stored = await getPayment(reference)
      targetChargeId = stored?.chargeId ?? null
    }

    if (targetChargeId) {
      chargeData = await fetchCharge(targetChargeId)
    }

    const nextAction = chargeData ? nextActionFromCharge(chargeData) : null
    const isSuccess =
      nextAction?.type === 'succeeded' ||
      chargeData?.status?.toLowerCase() === 'succeeded' ||
      chargeData?.status?.toLowerCase() === 'successful'

    if (reference && isSuccess) {
      try {
        const stored = await getPayment(reference)
        if (stored && stored.status !== 'succeeded') {
          stored.status = 'succeeded'
          await savePayment(stored)
        }
      } catch (e) {
        // Ignore firestore errors
      }
    }

    return NextResponse.json({
      success: isSuccess,
      status: chargeData?.status || 'unknown',
      nextAction,
      charge: chargeData,
    })
  } catch (error: any) {
    console.error('Flutterwave v4 verification error:', error)
    return NextResponse.json(
      {
        error: error?.message || 'Verification failed',
      },
      { status: 500 }
    )
  }
}
