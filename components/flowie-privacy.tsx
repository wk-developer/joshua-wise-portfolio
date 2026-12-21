"use client"

import { useState, useEffect, useRef } from "react"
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
  Share2, 
  Trash2, 
  Baby, 
  RefreshCw, 
  Mail, 
  Mic, 
  Bell, 
  HardDrive,
  Info,
  Calendar,
  Sparkles
} from "lucide-react"

// Define the privacy policy sections
const getSections = (copied: boolean, handleCopy: () => void) => [
  {
    id: "info-collect",
    title: "1. Information We Collect",
    icon: Database,
    keywords: ["collect", "notes", "tasks", "microphone", "record_audio", "storage", "notifications", "data", "permissions"],
    content: (
      <div className="space-y-6">
        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            A. Data You Provide Directly
          </h4>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Notes and Tasks:</strong> Any text, titles, checklists, or reminders you create in the App are processed to provide the core note-taking and task-tracking functionality.
            </li>
            <li>
              <strong className="text-foreground">Voice and Audio Recordings:</strong> When you use the Voice Notes feature, we access your device’s microphone to record audio files.
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            B. Device Permissions Requested
          </h4>
          <p className="text-muted-foreground mb-4">
            To provide our core features, the App requests access to the following device functions:
          </p>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 w-fit">
                <Mic className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-purple-500 font-mono tracking-tight leading-tight">RECORD_AUDIO</span>
                <span className="text-xs text-muted-foreground leading-relaxed">Required to capture and record voice notes.</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500 w-fit">
                <HardDrive className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-indigo-500 font-mono tracking-tight leading-tight">STORAGE</span>
                <span className="text-xs text-muted-foreground leading-relaxed">READ/WRITE storage to save tasks and audio files locally.</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-pink-500/10 text-pink-500 w-fit">
                <Bell className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-pink-500 font-mono tracking-tight leading-tight">POST_NOTIFICATIONS</span>
                <span className="text-xs text-muted-foreground leading-relaxed">Required to deliver reminders and progress alerts.</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            C. Automatically Collected Data
          </h4>
          <p className="text-muted-foreground leading-relaxed">
            We do not collect any personal identifying information automatically. We do not use tracking cookies, and the App is designed to run locally first without requiring account registration.
          </p>
        </div>
      </div>
    )
  },
  {
    id: "use-process",
    title: "2. How We Use and Process Your Information",
    icon: Cpu,
    keywords: ["use", "process", "local-first", "on-device", "storage", "gemini", "ai", "transcription", "summaries"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Flowie is built as a <strong className="text-foreground">local-first</strong> application.
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">On-Device Processing & Storage:</strong> Your notes, tasks, progress logs, and audio recordings are stored locally on your device using secure local storage.
          </li>
          <li>
            <strong className="text-foreground">AI Transcription & Analysis:</strong> To generate AI-powered summaries, extract key action items, and transcribe voice notes, the App transmits the relevant note text or audio files to the <strong className="text-foreground">Google Gemini API (Generative Language API)</strong>. This processing is transient and done solely to deliver these AI features.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "data-sharing",
    title: "3. Data Sharing and Third-Party Services",
    icon: Share2,
    keywords: ["sharing", "third-party", "sell", "trade", "rent", "gemini", "play services", "google"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          We do not sell, trade, or rent your personal data to third parties. We only transmit data to third-party services necessary to provide the App’s features:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Google Gemini API:</strong> Note contents and audio recordings are sent to Google's Generative Language API for speech-to-text translation, summaries, and text improvement. Data transmitted to the Gemini API is governed by <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80 underline font-medium transition-colors">Google's Privacy Policy</a>.
          </li>
          <li>
            <strong className="text-foreground">Google Play Services (Android only):</strong> The App uses Google Play Services for core application performance, distribution, and updates.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "retention-deletion",
    title: "4. Data Retention and Deletion",
    icon: Trash2,
    keywords: ["retention", "deletion", "uninstall", "delete", "clear", "remove", "local data"],
    content: (
      <div className="space-y-4">
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Local Data:</strong> Because your data is stored locally on your device, you have full control over it. You can modify or delete notes and tasks at any time. Uninstalling the App will delete all locally stored notes, tasks, and audio files.
          </li>
          <li>
            <strong className="text-foreground">AI Processing Data:</strong> We do not retain copies of the data sent to the Gemini API on any external server under our control.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "security",
    title: "5. Security of Your Information",
    icon: Lock,
    keywords: ["security", "protect", "transmission", "passwords", "biometrics", "physical device"],
    content: (
      <p className="text-muted-foreground leading-relaxed">
        We use industry-standard security measures on your device to protect your local data. However, please remember that no method of transmission over the internet or method of electronic storage is 100% secure. We encourage you to secure your physical device with passwords or biometrics.
      </p>
    )
  },
  {
    id: "children",
    title: "6. Children's Privacy",
    icon: Baby,
    keywords: ["children", "under 13", "kids", "age 13", "knowingly collect"],
    content: (
      <p className="text-muted-foreground leading-relaxed">
        Our App is not intended for use by children under the age of 13. We do not knowingly collect personal identifiable information from children under 13. If we discover that a child under 13 has provided us with personal information, we will delete it immediately.
      </p>
    )
  },
  {
    id: "changes",
    title: "7. Changes to This Privacy Policy",
    icon: RefreshCw,
    keywords: ["changes", "update", "periodically", "last updated", "modify"],
    content: (
      <p className="text-muted-foreground leading-relaxed">
        We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. You are advised to review this Privacy Policy periodically for any changes.
      </p>
    )
  },
  {
    id: "contact",
    title: "8. Contact Us",
    icon: Mail,
    keywords: ["contact", "email", "support", "developer", "questions", "suggestions", "wiseking"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          If you have any questions or suggestions about this Privacy Policy, please contact us at:
        </p>
        <div className="rounded-2xl border border-border bg-card/30 backdrop-blur-sm overflow-hidden">
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground uppercase tracking-wider block font-semibold">Developer / Company</span>
              <span className="font-semibold text-lg text-foreground">Joshua Wise (Wiseking)</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground uppercase tracking-wider block font-semibold">Support Email</span>
              <a href="mailto:w.kdevs@gmail.com" className="text-primary hover:underline font-semibold text-base block">
                w.kdevs@gmail.com
              </a>
            </div>
          </div>
          <div className="px-5 pb-5">
            <button
              onClick={handleCopy}
              className="w-full sm:w-auto px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 font-medium rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] shadow-sm"
              aria-label="Copy support email address to clipboard"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Email</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }
]

export default function FlowiePrivacy() {
  const [searchQuery, setSearchQuery] = useState("")
  const [activeSection, setActiveSection] = useState("")
  const [copied, setCopied] = useState(false)
  const observer = useRef<IntersectionObserver | null>(null)

  const handleCopy = () => {
    navigator.clipboard.writeText("w.kdevs@gmail.com")
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    window.print()
  }

  const sectionsData = getSections(copied, handleCopy)

  // Implement intersection observer for scrollspy navigation
  useEffect(() => {
    const sectionElements = sectionsData.map(sec => document.getElementById(sec.id)).filter(Boolean) as HTMLElement[]

    if (observer.current) observer.current.disconnect()

    observer.current = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting)
        if (visibleEntries.length > 0) {
          // Find the one that occupies the top-most part of the screen
          const sorted = visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          setActiveSection(sorted[0].target.id)
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px" // Triggers when section occupies the mid-upper portion of viewport
      }
    )

    sectionElements.forEach((el) => observer.current?.observe(el))

    return () => {
      observer.current?.disconnect()
    }
  }, [sectionsData])

  // Filter sections based on search query
  const filteredSections = sectionsData.map(section => {
    const query = searchQuery.toLowerCase().trim()
    if (!query) return { ...section, isMatch: true }

    // Match in title, content keywords, or content text
    const inTitle = section.title.toLowerCase().includes(query)
    const inKeywords = section.keywords.some(kw => kw.toLowerCase().includes(query))
    
    return {
      ...section,
      isMatch: inTitle || inKeywords
    }
  })

  // Quick navigation handler
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 100 // Sticky header height allowance
      const bodyRect = document.body.getBoundingClientRect().top
      const elementRect = element.getBoundingClientRect().top
      const elementPosition = elementRect - bodyRect
      const offsetPosition = elementPosition - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      })
    }
  }

  return (
    <div className="min-h-screen bg-background relative flex flex-col font-sans transition-colors duration-300">
      {/* Visual background elements */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-primary/5 via-primary/2 to-transparent pointer-events-none print:hidden" />
      <div className="absolute top-[20%] left-[-10%] w-[350px] h-[350px] rounded-full bg-purple-500/5 blur-[80px] pointer-events-none print:hidden animate-pulse-neon" />
      <div className="absolute top-[40%] right-[-10%] w-[400px] h-[400px] rounded-full bg-indigo-500/5 blur-[90px] pointer-events-none print:hidden animate-pulse-neon" style={{ animationDelay: "1s" }} />

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 w-full glass shadow-sm border-b border-border/60 transition-all duration-300 print:hidden">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group font-medium"
            id="back-home-btn"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Portfolio</span>
          </a>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs bg-primary/10 text-primary font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Mobile App
            </span>
            <div className="flex items-center gap-1.5 font-bold text-foreground">
              <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-primary-foreground shadow-sm">
                <Shield className="w-4 h-4" />
              </div>
              <span className="text-sm tracking-tight">Flowie Security Hub</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner Section */}
      <section className="relative container mx-auto px-4 pt-12 pb-8 border-b border-border/50 print:border-none print:py-0">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6 md:items-center md:justify-between">
          <div className="space-y-3">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground text-balance">
              Privacy Policy for <span className="text-primary relative group">Flowie <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-primary rounded-full origin-left transform scale-x-100 transition-transform" /></span>
            </h1>
            <p className="text-muted-foreground text-lg flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <span>Last Updated: <strong className="text-foreground">June 6, 2026</strong></span>
            </p>
          </div>
          <div className="flex gap-2 print:hidden shrink-0 mt-4 md:mt-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm hover:bg-card hover:border-primary/40 text-sm font-medium transition-all duration-300 hover:scale-[1.02]"
              aria-label="Print privacy policy documentation"
            >
              <Printer className="w-4 h-4" />
              <span>Print Policy</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Summary Cards (At a Glance) */}
      <section className="container mx-auto px-4 py-8 print:hidden">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-6 border border-border/80 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-xl pointer-events-none" />
            <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary animate-pulse-neon" />
              Flowie Privacy Principles At a Glance
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Local-First Storage</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  Your notes, tasks, and recordings stay securely on your physical device. Uninstalling deletes them.
                </span>
              </div>
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Transient AI Processing</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  Audio & notes are sent to the Google Gemini API solely for instant transcripts and summaries. No data is stored externally.
                </span>
              </div>
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Zero Commercial Sharing</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  We never sell, rent, or trade your data. There are no tracking scripts, ad networks, or user accounts.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout with Sidebar Table of Contents */}
      <main className="container mx-auto px-4 pb-24 flex-1">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Navigation - Sticky Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 hidden lg:flex flex-col gap-4 print:hidden">
            
            {/* Live Search Input */}
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search privacy terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition-all duration-300"
                aria-label="Search privacy policy contents"
              />
            </div>

            <div className="glass-card rounded-2xl p-5 border border-border/60">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                Table of Contents
              </h4>
              <nav className="flex flex-col gap-1">
                {sectionsData.map((section) => {
                  const isQueryActive = searchQuery.trim().length > 0
                  const isQueryMatch = filteredSections.find(s => s.id === section.id)?.isMatch
                  const isActive = activeSection === section.id

                  return (
                    <button
                      key={section.id}
                      onClick={() => scrollToSection(section.id)}
                      className={`w-full text-left text-xs py-2 px-3 rounded-lg font-medium transition-all duration-300 flex items-start justify-between gap-2 ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold pl-4"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      } ${isQueryActive && !isQueryMatch ? "opacity-35" : ""}`}
                    >
                      <span className="leading-snug line-clamp-2">{section.title}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-neon shrink-0 mt-1" />
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>

            {/* Micro Info Note */}
            <div className="p-4 rounded-xl bg-muted/40 border border-border/50 flex gap-3">
              <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                This document is formatted for readability and transparency. Click any section on the map to jump directly.
              </p>
            </div>
          </aside>

          {/* Core Privacy Policy Sections */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Mobile Search Bar */}
            <div className="relative group lg:hidden print:hidden mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search privacy terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm transition-all duration-300"
                aria-label="Search privacy policy contents mobile"
              />
            </div>

            {/* Intro text */}
            <div className="prose prose-neutral dark:prose-invert max-w-none mb-8 bg-card/10 p-5 rounded-2xl border border-border/30 backdrop-blur-sm print:bg-transparent print:p-0 print:border-none">
              <p className="text-muted-foreground leading-relaxed text-base">
                Welcome to Flowie (&ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). We are committed to protecting your privacy and ensuring you have a secure experience when using our mobile application, <strong className="text-foreground">Flowie: Notes, Tasks & Progress Tracker</strong> (the &ldquo;App&rdquo;).
              </p>
              <p className="text-muted-foreground leading-relaxed text-base mt-4">
                This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use Flowie. Please read this policy carefully. If you do not agree with the terms of this privacy policy, please do not access the App.
              </p>
            </div>

            {/* Render Sections */}
            {filteredSections.map((section) => {
              const isQueryActive = searchQuery.trim().length > 0
              const isMatch = section.isMatch
              const Icon = section.icon

              return (
                <section
                  key={section.id}
                  id={section.id}
                  className={`scroll-mt-24 p-6 sm:p-8 rounded-2xl border transition-all duration-500 bg-card/45 backdrop-blur-sm relative overflow-hidden group ${
                    activeSection === section.id 
                      ? "border-primary/50 shadow-md shadow-primary/5" 
                      : "border-border/80 shadow-sm"
                  } ${isQueryActive && !isMatch ? "opacity-25 scale-[0.98] blur-[0.5px]" : ""} ${isQueryActive && isMatch ? "ring-2 ring-primary/25 border-primary" : ""} print:opacity-100 print:scale-100 print:border-none print:shadow-none print:p-0 print:mb-8`}
                >
                  {/* Decorative background glow for active section */}
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-primary/2.5 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 ${
                    activeSection === section.id ? "opacity-100" : "opacity-0"
                  }`} />

                  {/* Section Title */}
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-5 flex items-center gap-3 border-b border-border/50 pb-3 group-hover:text-primary transition-colors print:text-lg print:border-b print:pb-1">
                    <span className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 transition-transform duration-300 group-hover:scale-115 print:hidden">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span>{section.title}</span>
                  </h2>

                  {/* Section Content */}
                  <div className="text-sm sm:text-base leading-relaxed print:text-sm">
                    {section.content}
                  </div>
                </section>
              )
            })}
          </div>

        </div>
      </main>

      {/* Footer Info */}
      <footer className="w-full border-t border-border/50 bg-card/20 py-8 print:hidden">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-2 text-sm text-muted-foreground">
          <p>© 2026 Wiseking. All rights reserved.</p>
          <div className="flex justify-center gap-4 text-xs">
            <a href="/" className="hover:text-foreground transition-colors">Portfolio</a>
            <span>•</span>
            <a href="/linktree" className="hover:text-foreground transition-colors">Links</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
