import { NextResponse } from 'next/server'
import { getAllMerchandise } from '@/lib/merchandise'

// Cache the response for 5 minutes (ISR-style server-side cache)
export const revalidate = 300

export async function GET() {
  const hasPrintify = !!(process.env.PRINTIFY_API || process.env.PRINTIFY_API_KEY)
  const hasPrintful = !!process.env.PRINTFUL_COLLECTION_API

  if (!hasPrintify && !hasPrintful) {
    return NextResponse.json(
      {
        error: 'Missing configuration',
        details: 'Neither PRINTIFY_API nor PRINTFUL_COLLECTION_API is configured',
      },
      { status: 500 }
    )
  }

  try {
    const products = await getAllMerchandise()

    return NextResponse.json(products, {
      headers: {
        // Cache at the CDN/browser edge for 5 minutes, stale-while-revalidate for 10 minutes
        'Cache-Control': 's-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('Error fetching merchandise collection:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
