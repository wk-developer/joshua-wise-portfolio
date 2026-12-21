import { getAdminDb } from '@/lib/firebase-admin'
import { DEFAULT_SITE_CONTENT, mergeSiteContent, type SiteContent } from '@/lib/site-content'

export async function getSiteContentServer(): Promise<SiteContent> {
  try {
    const adminDb = getAdminDb()
    const snap = await adminDb.collection('site_content').doc('main').get()
    if (!snap.exists) return DEFAULT_SITE_CONTENT
    return mergeSiteContent(snap.data() as Partial<SiteContent>)
  } catch (error) {
    console.warn('[SiteContent] Falling back to defaults:', error)
    return DEFAULT_SITE_CONTENT
  }
}
