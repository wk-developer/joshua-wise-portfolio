import { Navigation } from "@/components/navigation"
import { DailyEdgeSection } from "@/components/dailyedge-section"

export const metadata = {
  title: "DailyEdge AI | Wiseking",
  description: "AI-Powered Innovation - Revolutionary coaching platform designed for Gen Z and millennials",
}

export default function DailyEdgePage() {
  return (
    <main className="min-h-screen bg-background">
      <Navigation />
      <div className="pt-16">
        <DailyEdgeSection />
      </div>
    </main>
  )
}
