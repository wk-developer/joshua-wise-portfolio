import fs from 'fs'
import path from 'path'
import { initializeApp, getApps, cert, type ServiceAccount } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'
import type { NextRequest } from 'next/server'

const DEFAULT_ADMIN_EMAILS = ['w.kdevs@gmail.com']
const LOCAL_SERVICE_ACCOUNT_FILE = 'wisekingbrand-firebase-adminsdk-fbsvc-665d6375cc.json'

function getAllowedAdminEmails(): string[] {
  const envList = process.env.ADMIN_EMAILS
  if (envList && envList.trim()) {
    return envList
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  }
  return DEFAULT_ADMIN_EMAILS
}

export function isAllowedAdminEmail(email: string | undefined | null): boolean {
  if (!email) return false
  return getAllowedAdminEmails().includes(email.trim().toLowerCase())
}

function loadServiceAccount(): ServiceAccount {
  // 1. Prefer env variable (recommended for Vercel/production deployments)
  const rawEnv = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || '').trim()
  if (rawEnv) {
    try {
      const jsonStr = rawEnv.startsWith('{')
        ? rawEnv
        : Buffer.from(rawEnv, 'base64').toString('utf8')
      return JSON.parse(jsonStr) as ServiceAccount
    } catch (e) {
      console.error('[Firebase Admin] Failed to parse FIREBASE_SERVICE_ACCOUNT_JSON:', e)
    }
  }

  // 2. Fallback to local service account file in project root
  const localPath = path.join(process.cwd(), LOCAL_SERVICE_ACCOUNT_FILE)
  if (fs.existsSync(localPath)) {
    const fileContent = fs.readFileSync(localPath, 'utf8')
    return JSON.parse(fileContent) as ServiceAccount
  }

  throw new Error(
    'Firebase Admin credentials not found. Set FIREBASE_SERVICE_ACCOUNT_JSON or place the service account JSON in the project root.'
  )
}

function getAdminApp() {
  if (getApps().length > 0) {
    return getApps()[0]
  }
  const serviceAccount = loadServiceAccount()
  return initializeApp({
    credential: cert(serviceAccount),
    projectId: (serviceAccount as any).project_id || 'wisekingbrand',
  })
}

export function getAdminAuth() {
  return getAuth(getAdminApp())
}

export function getAdminDb() {
  return getFirestore(getAdminApp())
}

export type VerifiedAdmin = {
  uid: string
  email: string
  name?: string
  picture?: string
}

export async function verifyAdminRequest(
  request: NextRequest
): Promise<{ ok: true; admin: VerifiedAdmin } | { ok: false; status: number; error: string }> {
  try {
    const authHeader = request.headers.get('authorization') || ''
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : ''

    if (!token) {
      return { ok: false, status: 401, error: 'Missing authentication token. Please sign in with Google.' }
    }

    const adminAuth = getAdminAuth()
    const decoded = await adminAuth.verifyIdToken(token)
    const email = (decoded.email || '').trim().toLowerCase()

    if (!email || !isAllowedAdminEmail(email)) {
      return {
        ok: false,
        status: 403,
        error: `Access denied. Only authorized admin accounts may access this panel.`,
      }
    }

    if (decoded.email_verified === false) {
      return {
        ok: false,
        status: 403,
        error: 'Please verify your Google email address before accessing the admin panel.',
      }
    }

    // Ensure admin custom claim is set on the Firebase Auth user
    if (!decoded.admin) {
      try {
        await adminAuth.setCustomUserClaims(decoded.uid, {
          admin: true,
          role: 'admin',
        })
      } catch (claimErr) {
        console.warn('[Firebase Admin] Could not set custom claims:', claimErr)
      }
    }

    // Record admin login in Firestore
    try {
      const adminDb = getAdminDb()
      await adminDb.collection('admins').doc(email).set(
        {
          uid: decoded.uid,
          email,
          name: decoded.name || 'Admin',
          picture: decoded.picture || null,
          role: 'admin',
          lastLoginAt: new Date().toISOString(),
        },
        { merge: true }
      )
    } catch (dbErr) {
      console.warn('[Firebase Admin] Could not update admin doc:', dbErr)
    }

    return {
      ok: true,
      admin: {
        uid: decoded.uid,
        email,
        name: decoded.name,
        picture: decoded.picture,
      },
    }
  } catch (error: any) {
    console.error('[Firebase Admin] Token verification error:', error)
    return {
      ok: false,
      status: 401,
      error: 'Invalid or expired session. Please sign in with Google again.',
    }
  }
}
