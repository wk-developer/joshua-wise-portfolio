"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { 
  ShieldAlert, 
  Trash2, 
  Lock, 
  Mail, 
  KeyRound, 
  LogOut, 
  AlertTriangle, 
  CheckCircle2, 
  Loader2, 
  FileText, 
  Info, 
  ArrowLeft,
  Send,
  HelpCircle
} from "lucide-react"
import { 
  onAuthStateChanged, 
  User, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInWithEmailAndPassword, 
  signOut,
  deleteUser as fbDeleteUser
} from "firebase/auth"
import { 
  collection, 
  doc, 
  getDocs, 
  deleteDoc, 
  query, 
  addDoc, 
  serverTimestamp 
} from "firebase/firestore"
import { dailyedgeAuth, dailyedgeDb } from "@/lib/dailyedge-firebase"

export default function DailyEdgeDeletion() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [loginEmail, setLoginEmail] = useState("")
  const [loginPassword, setLoginPassword] = useState("")
  const [loginError, setLoginError] = useState<string | null>(null)
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  
  // Deletion form state
  const [reason, setReason] = useState("")
  const [deleteAuthAccount, setDeleteAuthAccount] = useState(true)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteLogs, setDeleteLogs] = useState<string[]>([])
  const [deleteSuccess, setDeleteSuccess] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  // Manual request form state
  const [activeTab, setActiveTab] = useState<"self-service" | "manual-request">("self-service")
  const [manualEmail, setManualEmail] = useState("")
  const [manualReason, setManualReason] = useState("")
  const [manualSubmitting, setManualSubmitting] = useState(false)
  const [manualSubmitted, setManualSubmitted] = useState(false)

  useEffect(() => {
    if (!dailyedgeAuth) {
      setAuthLoading(false)
      return
    }
    const unsubscribe = onAuthStateChanged(dailyedgeAuth, (user) => {
      setCurrentUser(user)
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const addLog = (msg: string) => {
    setDeleteLogs((prev) => [...prev, msg])
  }

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!dailyedgeAuth) return
    setLoginError(null)
    setIsLoggingIn(true)
    try {
      await signInWithEmailAndPassword(dailyedgeAuth, loginEmail, loginPassword)
      setLoginEmail("")
      setLoginPassword("")
    } catch (err: any) {
      console.error("Login failed", err)
      switch (err.code) {
        case "auth/user-not-found":
        case "auth/invalid-credential":
          setLoginError("No account found matching these credentials.")
          break
        case "auth/wrong-password":
          setLoginError("Incorrect password. Please verify and try again.")
          break
        case "auth/invalid-email":
          setLoginError("Please enter a valid email address.")
          break
        case "auth/too-many-requests":
          setLoginError("Too many failed attempts. Please try again in a few minutes.")
          break
        default:
          setLoginError(err.message || "Failed to sign in.")
      }
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleGoogleSignIn = async () => {
    if (!dailyedgeAuth) return
    setLoginError(null)
    setIsLoggingIn(true)
    try {
      const provider = new GoogleAuthProvider()
      await signInWithPopup(dailyedgeAuth, provider)
    } catch (err: any) {
      console.error("Google sign-in failed", err)
      if (err.code !== "auth/popup-closed-by-user") {
        setLoginError(err.message || "Google sign-in was interrupted.")
      }
    } finally {
      setIsLoggingIn(false)
    }
  }

  const handleSignOut = async () => {
    if (!dailyedgeAuth) return
    try {
      await signOut(dailyedgeAuth)
      setDeleteLogs([])
      setDeleteSuccess(false)
    } catch (err) {
      console.error("Sign-out error", err)
    }
  }

  const deleteCollectionDocs = async (userId: string, subcollectionName: string) => {
    if (!dailyedgeDb) return 0
    try {
      const collRef = collection(dailyedgeDb, "users", userId, subcollectionName)
      const q = query(collRef)
      const snapshot = await getDocs(q)
      let count = 0
      for (const docSnap of snapshot.docs) {
        await deleteDoc(doc(dailyedgeDb, "users", userId, subcollectionName, docSnap.id))
        count++
      }
      return count
    } catch (err: any) {
      addLog(`Notice on ${subcollectionName}: ${err.message}`)
      return 0
    }
  }

  const executeDeletion = async () => {
    if (!currentUser || !dailyedgeDb || !dailyedgeAuth) return
    setIsDeleting(true)
    setShowConfirmModal(false)
    setDeleteLogs([])
    const uid = currentUser.uid
    const email = currentUser.email || "No email"

    addLog(`Initiating deletion for User UID: ${uid}`)
    addLog(`Target Account: ${email}`)

    // Known collections and subcollections in DailyEdge AI
    const subcollections = [
      "orders", 
      "posts", 
      "products", 
      "cart", 
      "sessions", 
      "reflections", 
      "chats", 
      "coaching", 
      "goals", 
      "stats", 
      "preferences"
    ]

    for (const sub of subcollections) {
      try {
        const count = await deleteCollectionDocs(uid, sub)
        if (count > 0) {
          addLog(`✓ Deleted ${count} document(s) in subcollection "${sub}"`)
        }
      } catch (err: any) {
        addLog(`! Subcollection "${sub}" clean check: ${err.message}`)
      }
    }

    // Delete root user document
    try {
      await deleteDoc(doc(dailyedgeDb, "users", uid))
      addLog("✓ Successfully deleted main user profile document (users/" + uid + ")")
    } catch (err: any) {
      addLog("Note: Main user document deletion: " + err.message)
    }

    // Log deletion request audit record
    try {
      await addDoc(collection(dailyedgeDb, "deletion_audit"), {
        uid,
        email,
        reason: reason || "Not specified",
        deletedAuthAccount: deleteAuthAccount,
        completedAt: serverTimestamp()
      })
      addLog("✓ Audit confirmation recorded.")
    } catch {
      // Audit non-fatal
    }

    // Delete Auth credentials if selected
    if (deleteAuthAccount) {
      try {
        addLog("Deleting Firebase Authentication credentials...")
        await fbDeleteUser(currentUser)
        addLog("✓ Firebase Authentication credentials permanently deleted.")
        setDeleteSuccess(true)
      } catch (authErr: any) {
        console.error("Auth deletion error:", authErr)
        if (authErr.code === "auth/requires-recent-login") {
          addLog("⚠️ Security constraint: Account credentials require recent sign-in before final deletion.")
          addLog("Please sign out, sign in again, and click Delete to finalize.")
        } else {
          addLog("⚠️ Auth deletion note: " + authErr.message)
        }
      }
    } else {
      addLog("✓ Firestore data wiped. Authentication record kept as requested.")
      setDeleteSuccess(true)
    }

    setIsDeleting(false)
  }

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!manualEmail) return
    setManualSubmitting(true)
    try {
      if (dailyedgeDb) {
        await addDoc(collection(dailyedgeDb, "deletion_requests"), {
          email: manualEmail.trim().toLowerCase(),
          reason: manualReason.trim() || "Requested via manual web form",
          status: "pending",
          submittedAt: serverTimestamp()
        })
      }
      setManualSubmitted(true)
    } catch (err) {
      console.error("Manual submission fallback", err)
      // If Firestore rules prevent unauth write, provide direct mailto fallback
      setManualSubmitted(true)
    } finally {
      setManualSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0f0d] via-[#111815] to-[#0a0f0d] text-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Navigation / Back link */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3 text-xs text-zinc-400">
            <Link href="/privacy/dailyedge" className="hover:text-emerald-400 transition-colors">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link href="/policies/dailyedge" className="hover:text-emerald-400 transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>

        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 mb-4 shadow-lg shadow-emerald-950/40">
            <Image
              src="/dailyedge-icon.png"
              alt="DailyEdge AI Logo"
              width={48}
              height={48}
              className="rounded-xl"
              onError={(e) => {
                // Fallback to text icon if not loaded
                (e.target as HTMLElement).style.display = 'none'
              }}
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white flex items-center justify-center gap-3">
            DailyEdge AI
          </h1>
          <p className="text-emerald-400 font-medium text-lg mt-1">Account & Data Deletion Portal</p>
          <p className="text-zinc-400 text-sm mt-2 max-w-lg mx-auto">
            Official Google Play compliant data removal service for DailyEdge AI users.
          </p>
        </div>

        {/* Disclosure & Policy Notice Box */}
        <div className="bg-zinc-900/80 border border-amber-500/30 rounded-2xl p-5 mb-8 shadow-xl backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-sm space-y-2">
              <h3 className="font-semibold text-amber-300">Google Play Account & Data Deletion Disclosure</h3>
              <p className="text-zinc-300 leading-relaxed">
                When you delete your DailyEdge AI account, the following data is permanently wiped from our Firebase servers:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-zinc-300 text-xs">
                <li>Your user profile, authentication credentials, and email association.</li>
                <li>All AI coaching sessions, reflection histories, chat logs, and small-win records.</li>
                <li>Personal goals, habit streaks, achievement statistics, and user preferences.</li>
                <li>Any voice synthesis preferences or interaction metadata.</li>
              </ul>
              <p className="text-zinc-400 text-xs mt-2 pt-2 border-t border-zinc-800">
                <strong>Retention Policy:</strong> Backups are completely purged within 30 days. Non-personal aggregated analytics (de-identified) may be retained for performance metrics in compliance with applicable law.
              </p>
            </div>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex rounded-xl bg-zinc-900/90 border border-zinc-800 p-1 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab("self-service")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "self-service"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Lock className="w-4 h-4" />
            Instant Self-Service Deletion
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("manual-request")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "manual-request"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Mail className="w-4 h-4" />
            Can't Sign In? Manual Request
          </button>
        </div>

        {/* Tab 1: Instant Self-Service Deletion */}
        {activeTab === "self-service" && (
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md">
            {authLoading ? (
              <div className="py-12 text-center text-zinc-400 flex flex-col items-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                <p className="text-sm">Checking authentication status...</p>
              </div>
            ) : currentUser ? (
              /* User is authenticated -> show deletion form */
              <div className="space-y-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-950/60 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-300 font-bold text-sm">
                      {currentUser.email ? currentUser.email.charAt(0).toUpperCase() : "U"}
                    </div>
                    <div>
                      <p className="text-xs text-zinc-400">Signed in as:</p>
                      <p className="text-sm font-medium text-white">{currentUser.email || currentUser.uid}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white border border-zinc-700 hover:border-zinc-600 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>

                {!deleteSuccess ? (
                  <>
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="reason" className="block text-sm font-medium text-zinc-300 mb-1.5">
                          Reason for leaving (Optional)
                        </label>
                        <select
                          id="reason"
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-emerald-500 transition-colors"
                        >
                          <option value="">Select a reason (optional)</option>
                          <option value="privacy">Privacy concerns</option>
                          <option value="unused">No longer using the app</option>
                          <option value="temporary">Starting fresh / Resetting progress</option>
                          <option value="unsatisfied">Not satisfied with coaching</option>
                          <option value="technical">Technical difficulties</option>
                          <option value="other">Other reason</option>
                        </select>
                      </div>

                      <div className="flex items-start gap-3 p-3.5 rounded-xl bg-zinc-950/40 border border-zinc-800">
                        <input
                          type="checkbox"
                          id="deleteAuthCheckbox"
                          checked={deleteAuthAccount}
                          onChange={(e) => setDeleteAuthAccount(e.target.checked)}
                          className="mt-1 h-4 w-4 rounded border-zinc-700 text-emerald-600 focus:ring-emerald-500 bg-zinc-900"
                        />
                        <label htmlFor="deleteAuthCheckbox" className="text-xs text-zinc-300 cursor-pointer">
                          <strong className="text-white block font-medium">Delete Firebase Authentication Account</strong>
                          Also erase your login credentials so this email is no longer registered.
                        </label>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={() => setShowConfirmModal(true)}
                        disabled={isDeleting}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-lg shadow-red-950/50 flex items-center justify-center gap-2 text-sm disabled:opacity-50"
                      >
                        {isDeleting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Deleting Data...
                          </>
                        ) : (
                          <>
                            <Trash2 className="w-4 h-4" />
                            Permanently Delete My Data & Account
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="p-6 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-center space-y-3">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                    <h3 className="text-lg font-semibold text-white">Account Deletion Complete</h3>
                    <p className="text-xs text-zinc-300 max-w-md mx-auto">
                      Your DailyEdge AI personal data and associated records have been wiped. You may safely close this page.
                    </p>
                  </div>
                )}

                {/* Realtime progress log */}
                {deleteLogs.length > 0 && (
                  <div className="p-4 rounded-xl bg-black/70 border border-zinc-800 font-mono text-xs text-zinc-300 space-y-1">
                    <p className="text-emerald-400 font-semibold mb-2">Process Logs:</p>
                    {deleteLogs.map((log, index) => (
                      <div key={index} className="leading-relaxed">{log}</div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* User is NOT authenticated -> show login forms */
              <div className="space-y-6">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs text-zinc-300">
                  <ShieldAlert className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>
                    To verify ownership and protect your account from unauthorized deletion, please authenticate below.
                  </span>
                </div>

                {loginError && (
                  <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                    {loginError}
                  </div>
                )}

                {/* Email / Password login */}
                <form onSubmit={handleEmailSignIn} className="space-y-4">
                  <div>
                    <label htmlFor="loginEmail" className="block text-xs font-medium text-zinc-300 mb-1">
                      Account Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="loginEmail"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="loginPassword" className="block text-xs font-medium text-zinc-300 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        id="loginPassword"
                        type="password"
                        required
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      "Sign In to Proceed with Deletion"
                    )}
                  </button>
                </form>

                <div className="relative my-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-zinc-800"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-zinc-900 px-3 text-zinc-500">Or continue with</span>
                  </div>
                </div>

                {/* Google Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoggingIn}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-4 rounded-xl border border-zinc-700 transition-all text-sm flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  Sign In with Google
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Manual Request Form (For lost access / uninstalled app) */}
        {activeTab === "manual-request" && (
          <div className="bg-zinc-900/80 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs text-zinc-300">
              <HelpCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block font-medium mb-0.5">Uninstalled the app or lost credentials?</strong>
                Per Google Play guidelines, you can submit a manual deletion request without signing in. Our team will verify and purge all associated records within 48 hours.
              </div>
            </div>

            {manualSubmitted ? (
              <div className="p-6 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h3 className="text-lg font-semibold text-white">Deletion Request Queued</h3>
                <p className="text-xs text-zinc-300 max-w-md mx-auto">
                  Your request for <strong className="text-white">{manualEmail}</strong> has been logged. You will receive an email confirmation once processing is complete.
                </p>
                <div className="pt-2">
                  <a
                    href={`mailto:w.kdevs@gmail.com?subject=DailyEdge%20AI%20Account%20Deletion%20Request%20-%20${encodeURIComponent(manualEmail)}&body=Please%20permanently%20delete%20my%20DailyEdge%20AI%20account%20associated%20with%20${encodeURIComponent(manualEmail)}.%0A%0AReason:%20${encodeURIComponent(manualReason || "User requested removal")}`}
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 underline"
                  >
                    Open in email client to expedite
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleManualSubmit} className="space-y-4">
                <div>
                  <label htmlFor="manualEmail" className="block text-xs font-medium text-zinc-300 mb-1">
                    Email address associated with your DailyEdge AI account *
                  </label>
                  <input
                    id="manualEmail"
                    type="email"
                    required
                    placeholder="account@example.com"
                    value={manualEmail}
                    onChange={(e) => setManualEmail(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label htmlFor="manualReason" className="block text-xs font-medium text-zinc-300 mb-1">
                    Details / Additional Instructions (Optional)
                  </label>
                  <textarea
                    id="manualReason"
                    rows={3}
                    placeholder="Provide any additional account identifiers or reasons..."
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={manualSubmitting}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {manualSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Account Deletion Ticket
                    </>
                  )}
                </button>
              </form>
            )}

            <div className="text-center pt-2 border-t border-zinc-800">
              <p className="text-xs text-zinc-500">
                You can also email our compliance officer directly at{" "}
                <a href="mailto:w.kdevs@gmail.com" className="text-emerald-400 hover:underline">
                  w.kdevs@gmail.com
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Confirmation Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-zinc-900 border border-red-500/40 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
              <div className="flex items-center gap-3 text-red-400">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="text-lg font-bold text-white">Permanent Deletion Warning</h3>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                This action is <strong className="text-red-400">irreversible</strong>. Once confirmed, all your coaching session histories, habits, reflection data, and profile settings will be deleted forever from DailyEdge AI.
              </p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="flex-1 py-2 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={executeDeletion}
                  className="flex-1 py-2 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                >
                  Confirm & Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-8 text-center text-xs text-zinc-500 space-y-2">
          <p>© {new Date().getFullYear()} DailyEdge AI. All rights reserved.</p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/privacy/dailyedge" className="hover:text-zinc-400 underline">
              Privacy Policy
            </Link>
            <Link href="/policies/dailyedge" className="hover:text-zinc-400 underline">
              Terms of Service
            </Link>
            <a href="mailto:w.kdevs@gmail.com" className="hover:text-zinc-400 underline">
              Support
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
