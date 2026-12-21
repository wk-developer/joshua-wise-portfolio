import { NextResponse } from 'next/server'
import { getSiteContentServer } from '@/lib/site-content-server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const content = await getSiteContentServer()
  return NextResponse.json(content, {
    headers: {
      'Cache-Control': 'no-store',
    },
  })
}
