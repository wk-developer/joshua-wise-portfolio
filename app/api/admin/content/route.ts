import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getAdminDb, verifyAdminRequest } from '@/lib/firebase-admin'
import { mergeSiteContent, type SiteContent } from '@/lib/site-content'
import { getSiteContentServer } from '@/lib/site-content-server'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const auth = await verifyAdminRequest(request)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  const content = await getSiteContentServer()
  return NextResponse.json({ ok: true, content })
}

export async function PUT(request: NextRequest) {
  const auth = await verifyAdminRequest(request)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = (await request.json()) as Partial<SiteContent>
    const current = await getSiteContentServer()

    const merged = mergeSiteContent({
      hero: body.hero ?? current.hero,
      projects: body.projects ?? current.projects,
      services: body.services ?? current.services,
      digitalProducts: body.digitalProducts ?? current.digitalProducts,
      settings: body.settings ?? current.settings,
      updatedAt: new Date().toISOString(),
    })

    // Strip any undefined fields before saving to Firestore
    const clean = JSON.parse(JSON.stringify(merged))
    const adminDb = getAdminDb()
    await adminDb.collection('site_content').doc('main').set(clean, { merge: false })

    // Immediately bust cached homepage so edits appear live
    try {
      revalidatePath('/')
    } catch {
      // safe no-op outside ISR context
    }

    return NextResponse.json({ ok: true, content: clean })
  } catch (error: any) {
    console.error('[Admin Content PUT] Error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to save site content' },
      { status: 500 }
    )
  }
}
