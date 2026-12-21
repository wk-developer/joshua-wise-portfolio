import { NextRequest, NextResponse } from 'next/server'
import { fetchCharge, getPayment, nextActionFromCharge, savePayment } from '@/lib/flutterwave'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const reference = searchParams.get('reference')
  const transactionId = searchParams.get('transaction_id') || searchParams.get('chargeId') || searchParams.get('charge_id')

  const verifyId = transactionId || reference

  if (!verifyId) {
    return NextResponse.json({ error: 'Payment reference or charge ID is required' }, { status: 400 })
  }

  try {
    let chargeData: any = null
    let targetChargeId: string | null | undefined = transactionId

    // Try finding the charge ID from stored payment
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
      payment: chargeData,
      status: chargeData?.status || (isSuccess ? 'succeeded' : 'pending'),
    })
  } catch (error) {
    console.error('Payment verification error:', error)
    return NextResponse.json({
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}