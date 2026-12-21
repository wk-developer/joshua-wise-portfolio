import { NextRequest, NextResponse } from 'next/server'
import { randomUUID } from 'crypto'
import { getStorage } from 'firebase-admin/storage'
import { getAdminDb, verifyAdminRequest } from '@/lib/firebase-admin'

export const dynamic = 'force-dynamic'

const MAX_BYTES = 8 * 1024 * 1024 // 8 MB
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)
}

export async function POST(request: NextRequest) {
  const auth = await verifyAdminRequest(request)
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('file')

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: 'Please select an image file to upload.' }, { status: 400 })
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only PNG, JPG, WEBP, or GIF images are supported.' },
        { status: 400 }
      )
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'Image must be 8 MB or smaller.' },
        { status: 400 }
      )
    }

    // Ensure admin app is initialized
    getAdminDb()
    const bucketName =
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || 'wisekingbrand.firebasestorage.app'
    const bucket = getStorage().bucket(bucketName)

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const token = randomUUID()
    const storagePath = `projects/${Date.now()}-${sanitizeFilename(file.name || 'image.png')}`
    const gcsFile = bucket.file(storagePath)

    await gcsFile.save(buffer, {
      metadata: {
        contentType: file.type,
        metadata: {
          firebaseStorageDownloadTokens: token,
        },
      },
      resumable: false,
    })

    const url = `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(
      storagePath
    )}?alt=media&token=${token}`

    return NextResponse.json({ ok: true, url, path: storagePath })
  } catch (error: any) {
    console.error('[Admin Upload POST] Error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to upload image.' },
      { status: 500 }
    )
  }
}
