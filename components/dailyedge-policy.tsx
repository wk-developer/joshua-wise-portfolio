"use client"

import { useState } from "react"
import Link from "next/link"
import { 
  Shield, 
  ArrowLeft, 
  Search, 
  Printer, 
  Copy, 
  Check, 
  Lock, 
  Database, 
  Cpu, 
  Trash2, 
  Baby, 
  Mail, 
  Sparkles,
  FileText,
  AlertTriangle,
  Scale
} from "lucide-react"

export default function DailyEdgePolicy() {
  const [activeTab, setActiveTab] = useState<"privacy" | "terms">("privacy")
  const [searchQuery, setSearchQuery] = useState("")
  const [copied, setCopied] = useState(false)

  const handleCopyLink = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0f0d] via-[#111815] to-[#0a0f0d] text-zinc-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Navigation / Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-zinc-800">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/deleteuser"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 hover:text-red-300 bg-red-950/30 border border-red-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Account Deletion
            </Link>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Share"}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              Print
            </button>
          </div>
        </div>

        {/* Title & Badge */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium mb-3">
            <Shield className="w-3.5 h-3.5" />
            Legal & Compliance Documentation
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white mb-2">
            DailyEdge AI
          </h1>
          <p className="text-lg text-zinc-400">
            Privacy Policy, Terms of Service & Data Safety Disclosures
          </p>
          <p className="text-xs text-zinc-500 mt-2">
            Last Updated: October 15, 2025 • Compliant with Google Play & Apple App Store Policies
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex rounded-xl bg-zinc-900/90 border border-zinc-800 p-1 mb-8">
          <button
            type="button"
            onClick={() => setActiveTab("privacy")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "privacy"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Shield className="w-4 h-4" />
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("terms")}
            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
              activeTab === "terms"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Scale className="w-4 h-4" />
            Terms of Service
          </button>
        </div>

        {/* Content Section */}
        {activeTab === "privacy" ? (
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-sm text-sm text-zinc-300 leading-relaxed">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">Introduction</h2>
              <p>
                This Privacy Policy explains how DailyEdge AI (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) collects, uses, and discloses information about you when you use our mobile application (the &ldquo;App&rdquo;). We are committed to protecting your privacy and handling your data in a transparent and secure manner, in compliance with Google Play Store and Apple App Store policies.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/20 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-emerald-300 block font-medium">Looking to Delete Your Data?</strong>
                You can permanently erase your account, coaching session logs, chat history, and preferences at any time via our{" "}
                <Link href="/deleteuser" className="text-emerald-400 underline font-semibold hover:text-emerald-300">
                  Account Deletion Portal
                </Link>.
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">1. Information We Collect</h2>
              <p className="mb-3">We collect information to provide and improve our personalized coaching services:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong className="text-white">Personal Information:</strong> When you create an account, we collect your email address, authentication credentials, username, and profile preferences.
                </li>
                <li>
                  <strong className="text-white">Usage & Coaching Data:</strong> Interactions with the AI coach, session counts (morning check-ins, evening reflections, coach conversations), and personal progress tracking (reflection notes, gratitude logs, small wins).
                </li>
                <li>
                  <strong className="text-white">Voice Synthesis & Audio:</strong> If you use voice interaction features, audio is processed transiently to convert speech to text and analyze clarity or pacing. We do not store raw voice recordings without explicit consent.
                </li>
                <li>
                  <strong className="text-white">Device Information:</strong> Device model, operating system version, unique device identifiers, and network information for crash reporting and optimization.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">2. How We Use Your Information</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>To provide and maintain personal AI coaching services and session workflows.</li>
                <li>To track your self-improvement progress, streaks, and achievements.</li>
                <li>To improve our conversational models and algorithmic response quality.</li>
                <li>To detect, prevent, and address technical issues or security breaches.</li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">3. Data Sharing & Third-Party Services</h2>
              <p className="mb-2">
                We do not sell, rent, or trade your personal information. We may share data only under strictly governed conditions:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-white">Service Providers:</strong> Cloud infrastructure (Firebase / Google Cloud) for database hosting, authentication, and secure back-end operations.
                </li>
                <li>
                  <strong className="text-white">Legal Obligations:</strong> If required by law, subpoena, or government authority to protect rights and safety.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">4. Data Retention & Deletion Rights</h2>
              <p className="mb-2">
                We retain user profile data and coaching records for as long as your account remains active.
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong className="text-white">Full Self-Service Deletion:</strong> You have the absolute right to delete your account and all associated Firestore records at any time through our{" "}
                  <Link href="/deleteuser" className="text-emerald-400 underline">
                    Account Deletion Page
                  </Link>.
                </li>
                <li>
                  <strong className="text-white">Backup Purge Schedule:</strong> All database backups are purged within 30 days of deletion.
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">5. Children&apos;s Privacy</h2>
              <p>
                DailyEdge AI is not intended for use by children under the age of 13. We do not knowingly collect personal information from children under 13. If we discover that a child under 13 has provided us with personal data, we will take immediate steps to delete it.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">6. Contact Information</h2>
              <p>
                For questions regarding this Privacy Policy or to exercise your data rights, reach us at:
              </p>
              <div className="mt-2 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800 text-xs space-y-1">
                <p>Email: <a href="mailto:w.kdevs@gmail.com" className="text-emerald-400 underline">w.kdevs@gmail.com</a></p>
                <p>Developer / Creator: Joshua Wise (Wiseking)</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8 backdrop-blur-sm text-sm text-zinc-300 leading-relaxed">
            <div>
              <h2 className="text-xl font-bold text-white mb-2">1. Acceptance of Terms</h2>
              <p>
                By downloading, accessing, or using DailyEdge AI (the &ldquo;App&rdquo;), you agree to be bound by these Terms of Service (&ldquo;Terms&rdquo;). If you do not agree to these Terms, you must refrain from using the App.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">2. Description of Service & AI Disclaimers</h2>
              <p className="mb-2">
                DailyEdge AI provides artificial intelligence-assisted personal wellness, coaching conversations, and habit tracking.
              </p>
              <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                <strong className="font-semibold block text-amber-300">Important Wellness & Medical Disclaimer:</strong>
                DailyEdge AI is designed for general self-reflection and personal growth only. It is NOT a medical, psychological, psychiatric, or healthcare service. It should never be used as a substitute for clinical diagnosis, mental health counseling, or professional medical advice.
              </div>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">3. User Accounts & Security</h2>
              <p>
                You are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account. You agree to notify us immediately at <a href="mailto:w.kdevs@gmail.com" className="text-emerald-400 underline">w.kdevs@gmail.com</a> of any unauthorized access.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">4. Intellectual Property</h2>
              <p>
                All software, user interfaces, branding, audio synthesis models, and content within DailyEdge AI are protected by intellectual property laws and remain the exclusive property of Joshua Wise (Wiseking).
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">5. Account Deletion & Termination</h2>
              <p>
                You may discontinue your use of the App and request immediate account deletion at any time via{" "}
                <Link href="/deleteuser" className="text-emerald-400 underline">
                  /deleteuser
                </Link>. We reserve the right to suspend or terminate accounts that violate our usage terms or engage in abuse.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">6. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by applicable law, DailyEdge AI and its creators shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from your use of or inability to use the service.
              </p>
            </div>

            <div>
              <h2 className="text-xl font-bold text-white mb-3">7. Contact & Inquiries</h2>
              <p>
                If you have questions regarding these Terms, contact us at:{" "}
                <a href="mailto:w.kdevs@gmail.com" className="text-emerald-400 underline">
                  w.kdevs@gmail.com
                </a>
              </p>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div className="mt-8 text-center text-xs text-zinc-500 space-y-2">
          <p>© {new Date().getFullYear()} DailyEdge AI • Wiseking. All rights reserved.</p>
          <div className="flex items-center justify-center gap-4">
            <Link href="/deleteuser" className="hover:text-zinc-400 underline">
              Account Deletion
            </Link>
            <Link href="/privacy/dailyedge" className="hover:text-zinc-400 underline">
              Privacy Policy
            </Link>
            <Link href="/policies/dailyedge" className="hover:text-zinc-400 underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
