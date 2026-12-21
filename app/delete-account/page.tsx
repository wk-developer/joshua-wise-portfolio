import type { Metadata } from "next"
import DailyEdgeDeletion from "@/components/dailyedge-deletion"

export const metadata: Metadata = {
  title: "Delete Account | DailyEdge AI",
  description: "Request permanent deletion of your DailyEdge AI account and personal coaching data.",
  robots: "index, follow",
}

export default function DeleteAccountPage() {
  return <DailyEdgeDeletion />
}
