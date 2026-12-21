import type { Metadata } from "next"
import DailyEdgePolicy from "@/components/dailyedge-policy"

export const metadata: Metadata = {
  title: "Privacy Policy & Terms | DailyEdge AI",
  description: "Official Privacy Policy and Terms of Service for DailyEdge AI.",
  robots: "index, follow",
}

export default function DailyEdgePoliciesPage() {
  return <DailyEdgePolicy />
}
