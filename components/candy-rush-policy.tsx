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
  Gamepad2, 
  Wifi, 
  Trophy, 
  Sparkles,
  Info,
  Calendar,
  FileText,
  AlertCircle
} from "lucide-react"

// Define the privacy policy & terms sections for Candy Rush
const getSections = (copied: boolean, handleCopy: () => void) => [
  {
    id: "info-collect",
    title: "1. Information We Collect",
    icon: Database,
    keywords: ["collect", "gameplay", "save data", "permissions", "internet", "storage", "vibrate", "device info", "scores"],
    content: (
      <div className="space-y-6">
        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            A. Player-Provided & Gameplay Data
          </h4>
          <p className="text-muted-foreground leading-relaxed mb-3">
            <strong className="text-foreground">Candy Rush</strong> (also referred to as &ldquo;Block Candy&rdquo;) is designed to provide fun, engaging mobile gaming experiences. We collect minimal data necessary to store your game progress and high scores.
          </p>
          <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
            <li>
              <strong className="text-foreground">Game Progress & High Scores:</strong> Level progression, unlocked achievements, coins/candies collected, and top scores are saved directly on your device.
            </li>
            <li>
              <strong className="text-foreground">Settings & Preferences:</strong> Sound effect toggles, music volume, control preferences, and graphical settings selected inside the game.
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            B. Device Permissions Requested
          </h4>
          <p className="text-muted-foreground mb-4">
            Candy Rush requests access to specific device capabilities solely to execute core game mechanics and display ads:
          </p>
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500 w-fit">
                <Wifi className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-amber-500 font-mono tracking-tight leading-tight">INTERNET & ACCESS_NETWORK_STATE</span>
                <span className="text-xs text-muted-foreground leading-relaxed">Used to fetch rewarded ads, display global leaderboards, and check network status.</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500 w-fit">
                <Gamepad2 className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-purple-500 font-mono tracking-tight leading-tight">VIBRATE</span>
                <span className="text-xs text-muted-foreground leading-relaxed">Provides haptic feedback during block matches, candy pops, and combo explosions.</span>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-border bg-card/40 backdrop-blur-sm flex flex-col gap-2 transition-all duration-300 hover:border-primary/30">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500 w-fit">
                <Database className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="font-bold text-[11px] block text-emerald-500 font-mono tracking-tight leading-tight">WRITE/READ_EXTERNAL_STORAGE</span>
                <span className="text-xs text-muted-foreground leading-relaxed">Saves local game state, audio settings, and player level progress.</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            C. Technical & Diagnostic Information
          </h4>
          <p className="text-muted-foreground leading-relaxed">
            When playing the game online, automated diagnostic data such as device hardware model, operating system version, screen resolution, frame rates, and crash reports may be logged to help improve game performance and stability.
          </p>
        </div>
      </div>
    )
  },
  {
    id: "use-process",
    title: "2. How We Use Information",
    icon: Cpu,
    keywords: ["use", "process", "gameplay", "leaderboards", "ads", "crashes", "performance", "features"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          We process collected information strictly for legitimate operational purposes:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Core Gameplay Execution:</strong> Maintaining current levels, high scores, active candy power-ups, and game state across sessions.
          </li>
          <li>
            <strong className="text-foreground">Leaderboards & Achievements:</strong> Displaying player high scores on Google Play Games or in-game leaderboards if enabled.
          </li>
          <li>
            <strong className="text-foreground">Ad Delivery & In-Game Rewards:</strong> Serving non-intrusive interstitial or optional rewarded video ads (e.g., granting bonus moves or extra lives).
          </li>
          <li>
            <strong className="text-foreground">Performance & Bug Fixes:</strong> Analyzing crash logs and frame rate bottlenecks across different mobile hardware.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "third-party",
    title: "3. Third-Party Services & Advertising",
    icon: Share2,
    keywords: ["third-party", "advertising", "admob", "unity ads", "google play", "analytics", "partners"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Candy Rush may integrate reputable third-party software development kits (SDKs) to facilitate advertising, analytics, and play services. These third parties operate independently under their own privacy policies:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Google Play Services & Google Play Games:</strong> Used for account sign-in, cloud save sync, and achievement tracking. Review <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Google's Privacy Policy</a>.
          </li>
          <li>
            <strong className="text-foreground">Ad Networks (Google AdMob / Unity Ads):</strong> Used to deliver ads. These networks may collect anonymous Advertising IDs (GAID/IDFA) to serve contextual or personalized advertisements in compliance with privacy laws.
          </li>
          <li>
            <strong className="text-foreground">Google Analytics / Firebase for Games:</strong> Provides aggregated, non-personally identifiable telemetry on active user counts and level completion rates.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "retention-deletion",
    title: "4. Data Storage & Player Control",
    icon: Trash2,
    keywords: ["storage", "retention", "delete", "clear cache", "uninstall", "save game", "reset progress"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Candy Rush prioritizes local storage for maximum privacy and offline accessibility:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">On-Device Storage:</strong> All save data remains directly stored inside your device’s application cache/data folder.
          </li>
          <li>
            <strong className="text-foreground">Deleting Game Data:</strong> You can reset or clear all saved data at any time by going to your mobile device settings: <code className="bg-muted px-1.5 py-0.5 rounded text-xs">Settings &gt; Apps &gt; Candy Rush &gt; Storage &gt; Clear Data</code>.
          </li>
          <li>
            <strong className="text-foreground">Uninstalling:</strong> Uninstalling the game will remove all locally stored high scores, candy coins, and level progress unless backed up via Google Play Games.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "security-fairplay",
    title: "5. Security & Fair Play",
    icon: Lock,
    keywords: ["security", "fair play", "cheating", "hacks", "apk", "intellectual property", "modifications"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          We maintain reasonable technical standards to protect local application files. Players are expected to maintain fair play standards while enjoying Candy Rush:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">No Unauthorized Hacks or Mods:</strong> Players may not reverse engineer, decompile, modify the APK binary, inject automated bots, or manipulate local memory values to cheat on public leaderboards.
          </li>
          <li>
            <strong className="text-foreground">Leaderboard Integrity:</strong> Scores detected to be generated via memory manipulation or automated scripts may be removed from global rankings without prior notice.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "children-privacy",
    title: "6. Children's Privacy (COPPA & GDPR Compliance)",
    icon: Baby,
    keywords: ["children", "coppa", "gdpr", "under 13", "kids", "minors", "parental consent"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          Candy Rush is a family-friendly casual puzzle game. We comply with the Children's Online Privacy Protection Act (COPPA) and GDPR regulations:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>We do not knowingly collect personal identifiable information from children under 13 years of age.</li>
          <li>Ad networks integrated into the game are configured with age-appropriate advertising tags and non-behavioral ad filtering where required by law.</li>
          <li>If a parent or guardian becomes aware that their child has provided personal information without consent, please contact us at <a href="mailto:w.kdevs@gmail.com" className="text-primary hover:underline font-medium">w.kdevs@gmail.com</a> for immediate deletion.</li>
        </ul>
      </div>
    )
  },
  {
    id: "terms-of-service",
    title: "7. Terms of Service & License Agreement",
    icon: FileText,
    keywords: ["terms", "service", "license", "eula", "ownership", "copyright", "intellectual property", "wiseking"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          By downloading, installing, or playing <strong className="text-foreground">Candy Rush</strong>, you agree to the following terms:
        </p>
        <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
          <li>
            <strong className="text-foreground">Limited License:</strong> You are granted a non-exclusive, non-transferable, revocable license to install and play Candy Rush for personal, non-commercial entertainment.
          </li>
          <li>
            <strong className="text-foreground">Intellectual Property:</strong> All game artwork, graphics, sound effects, music tracks, code, character designs, animations, logos, and titles are the exclusive intellectual property of <strong className="text-foreground">Joshua Wise (Wiseking)</strong>.
          </li>
          <li>
            <strong className="text-foreground">Disclaimer of Warranty:</strong> The game is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE&rdquo; basis without warranties of any kind, express or implied.
          </li>
        </ul>
      </div>
    )
  },
  {
    id: "changes-contact",
    title: "8. Policy Updates & Contact Information",
    icon: RefreshCw,
    keywords: ["changes", "updates", "contact", "email", "support", "joshua wise", "wiseking", "developer"],
    content: (
      <div className="space-y-4">
        <p className="text-muted-foreground leading-relaxed">
          We reserve the right to modify or update this Privacy Policy and Terms at any time. Any changes will be posted directly to this URL with an updated revision date.
        </p>
        
        <div className="mt-6 rounded-2xl border border-border bg-card/30 backdrop-blur-sm overflow-hidden">
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground uppercase tracking-wider block font-semibold">Game Developer / Creator</span>
              <span className="font-semibold text-lg text-foreground">Joshua Wise (Wiseking)</span>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-muted-foreground uppercase tracking-wider block font-semibold">Official Support Email</span>
              <a href="mailto:w.kdevs@gmail.com" className="text-primary hover:underline font-semibold text-base block">
                w.kdevs@gmail.com
              </a>
            </div>
          </div>
          <div className="px-5 pb-5">
            <button
              onClick={handleCopy}
              className="w-full sm:w-auto px-5 py-2.5 bg-primary text-primary-foreground hover:bg-primary/90 font-medium rounded-xl flex items-center justify-center gap-2 transition-all duration-300 hover:scale-[1.01] shadow-sm cursor-pointer"
              aria-label="Copy developer contact email"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Email Copied to Clipboard!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Support Email</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    )
  }
]

export default function CandyRushPolicy() {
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

  // Intersection observer for sticky sidebar navigation scrollspy
  useEffect(() => {
    const sectionElements = sectionsData.map(sec => document.getElementById(sec.id)).filter(Boolean) as HTMLElement[]

    if (observer.current) observer.current.disconnect()

    observer.current = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting)
        if (visibleEntries.length > 0) {
          const sorted = visibleEntries.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
          setActiveSection(sorted[0].target.id)
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px"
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

    const inTitle = section.title.toLowerCase().includes(query)
    const inKeywords = section.keywords.some(kw => kw.toLowerCase().includes(query))
    
    return {
      ...section,
      isMatch: inTitle || inKeywords
    }
  })

  // Quick smooth scroll handler
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 100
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
      {/* Dynamic background glow effects */}
      <div className="absolute top-0 inset-x-0 h-[500px] bg-gradient-to-b from-amber-500/5 via-primary/2 to-transparent pointer-events-none print:hidden" />
      <div className="absolute top-[15%] left-[-5%] w-[380px] h-[380px] rounded-full bg-amber-500/5 blur-[90px] pointer-events-none print:hidden animate-pulse-neon" />
      <div className="absolute top-[45%] right-[-5%] w-[420px] h-[420px] rounded-full bg-pink-500/5 blur-[100px] pointer-events-none print:hidden animate-pulse-neon" style={{ animationDelay: "1.2s" }} />

      {/* Top Header Navigation */}
      <header className="sticky top-0 z-40 w-full glass shadow-sm border-b border-border/60 transition-all duration-300 print:hidden">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors group font-medium text-sm"
            id="back-home-btn"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back to Portfolio</span>
          </a>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs bg-amber-500/10 text-amber-500 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Mobile Game
            </span>
            <div className="flex items-center gap-2 font-bold text-foreground">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-pink-500 flex items-center justify-center text-white shadow-md shadow-amber-500/20">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <span className="text-sm tracking-tight hidden sm:inline">Candy Rush Legal Center</span>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="relative container mx-auto px-4 pt-12 pb-8 border-b border-border/50 print:border-none print:py-0">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-6 md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-500 uppercase tracking-widest">
              <Trophy className="w-4 h-4" />
              <span>Official Game Policies & Terms</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground text-balance">
              Privacy Policy & Terms for <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-pink-500 to-purple-500">Candy Rush</span>
            </h1>
            <p className="text-muted-foreground text-base md:text-lg flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary shrink-0" />
              <span>Last Updated: <strong className="text-foreground">July 25, 2026</strong></span>
            </p>
          </div>
          <div className="flex gap-2 print:hidden shrink-0 mt-4 md:mt-0">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm hover:bg-card hover:border-primary/40 text-sm font-medium transition-all duration-300 hover:scale-[1.02] cursor-pointer"
              aria-label="Print policy document"
            >
              <Printer className="w-4 h-4" />
              <span>Print Document</span>
            </button>
          </div>
        </div>
      </section>

      {/* At-a-Glance Principles */}
      <section className="container mx-auto px-4 py-8 print:hidden">
        <div className="max-w-4xl mx-auto">
          <div className="glass-card rounded-2xl p-6 border border-border/80 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-amber-500/10 rounded-full blur-xl pointer-events-none" />
            <h3 className="text-base font-bold text-foreground mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse-neon" />
              Candy Rush Player Protection Principles
            </h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Local Game Progress</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  Your levels, high scores, and coins are saved directly on your device for fast offline gameplay.
                </span>
              </div>
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Fair Advertising</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  We use verified Google Play & AdMob networks for optional rewarded ads. No aggressive popup traps.
                </span>
              </div>
              <div className="bg-background/40 p-4 rounded-xl border border-border/50">
                <span className="font-semibold text-sm block text-foreground mb-1">Zero Personal Data Sales</span>
                <span className="text-xs text-muted-foreground leading-relaxed">
                  We do not harvest, sell, or rent your personal identity to external market brokers.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <main className="container mx-auto px-4 pb-24 flex-1">
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 hidden lg:flex flex-col gap-4 print:hidden">
            <div className="relative group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search policy & terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all duration-300"
                aria-label="Search policy contents"
              />
            </div>

            <div className="glass-card rounded-2xl p-5 border border-border/60">
              <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4">
                Policy Sections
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
                      className={`w-full text-left text-xs py-2 px-3 rounded-lg font-medium transition-all duration-300 flex items-start justify-between gap-2 cursor-pointer ${
                        isActive
                          ? "bg-amber-500/10 text-amber-500 font-semibold pl-4"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                      } ${isQueryActive && !isQueryMatch ? "opacity-35" : ""}`}
                    >
                      <span className="leading-snug line-clamp-2">{section.title}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse-neon shrink-0 mt-1" />
                      )}
                    </button>
                  )
                })}
              </nav>
            </div>

            <div className="p-4 rounded-xl bg-muted/40 border border-border/50 flex gap-3">
              <Info className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Click any section above to navigate instantly. You can search for specific terms like &quot;ads&quot;, &quot;scores&quot;, or &quot;permissions&quot;.
              </p>
            </div>
          </aside>

          {/* Sections list */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Mobile Search */}
            <div className="relative group lg:hidden print:hidden mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
              <input
                type="text"
                placeholder="Search policy & terms..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-card/60 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-sm transition-all duration-300"
                aria-label="Search policy contents mobile"
              />
            </div>

            {/* Intro text box */}
            <div className="prose prose-neutral dark:prose-invert max-w-none mb-8 bg-card/10 p-5 rounded-2xl border border-border/30 backdrop-blur-sm print:bg-transparent print:p-0 print:border-none">
              <p className="text-muted-foreground leading-relaxed text-base">
                Welcome to <strong className="text-foreground">Candy Rush</strong> (published by <strong className="text-foreground">Joshua Wise / Wiseking</strong>). This document details our commitment to your privacy, how data is processed, permissions required by the app, and the rules governing your use of our mobile game.
              </p>
              <p className="text-muted-foreground leading-relaxed text-base mt-3">
                By downloading, installing, or playing Candy Rush, you accept the practices and terms outlined below.
              </p>
            </div>

            {/* Rendered Sections */}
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
                      ? "border-amber-500/50 shadow-md shadow-amber-500/5" 
                      : "border-border/80 shadow-sm"
                  } ${isQueryActive && !isMatch ? "opacity-25 scale-[0.98] blur-[0.5px]" : ""} ${isQueryActive && isMatch ? "ring-2 ring-amber-500/25 border-amber-500" : ""} print:opacity-100 print:scale-100 print:border-none print:shadow-none print:p-0 print:mb-8`}
                >
                  <div className={`absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none transition-opacity duration-500 ${
                    activeSection === section.id ? "opacity-100" : "opacity-0"
                  }`} />

                  <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-5 flex items-center gap-3 border-b border-border/50 pb-3 group-hover:text-amber-500 transition-colors print:text-lg print:border-b print:pb-1">
                    <span className="p-2 rounded-lg bg-amber-500/10 text-amber-500 shrink-0 transition-transform duration-300 group-hover:scale-110 print:hidden">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span>{section.title}</span>
                  </h2>

                  <div className="text-sm sm:text-base leading-relaxed print:text-sm">
                    {section.content}
                  </div>
                </section>
              )
            })}
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-border/50 bg-card/20 py-8 print:hidden">
        <div className="container mx-auto px-4 max-w-4xl text-center space-y-2 text-sm text-muted-foreground">
          <p>© 2026 Joshua Wise (Wiseking). All rights reserved.</p>
          <div className="flex justify-center gap-4 text-xs">
            <a href="/" className="hover:text-foreground transition-colors">Portfolio</a>
            <span>•</span>
            <a href="/linktree" className="hover:text-foreground transition-colors">Links</a>
            <span>•</span>
            <a href="/privacy/flowie" className="hover:text-foreground transition-colors">Flowie Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
