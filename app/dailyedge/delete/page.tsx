import type { Metadata } from "next"
import DailyEdgeDeletion from "@/components/dailyedge-deletion"

export const metadata: Metadata = {
  title: "Delete Account - DailyEdge AI",
  description: "Official account deletion portal for DailyEdge AI.",
  robots: "index, follow",
}

export default function DailyEdgeDeleteRoute() {
  return <DailyEdgeDeletion />
}
