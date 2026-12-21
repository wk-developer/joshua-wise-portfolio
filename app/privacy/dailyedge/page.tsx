import type { Metadata } from "next"
import DailyEdgePolicy from "@/components/dailyedge-policy"

export const metadata: Metadata = {
  title: "Privacy Policy | DailyEdge AI",
  description: "Official Privacy Policy and Data Safety disclosures for DailyEdge AI by Joshua Wise (Wiseking). Learn how your wellness and coaching data is protected and managed.",
  keywords: [
    "DailyEdge AI",
    "Privacy Policy",
    "Data Safety",
    "Google Play",
    "AI Coach",
    "SpeechSynthesis",
    "Joshua Wise",
    "Wiseking"
  ],
  robots: "index, follow",
}

export default function DailyEdgePrivacyPage() {
  return <DailyEdgePolicy />
}
