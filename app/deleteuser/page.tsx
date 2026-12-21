import type { Metadata } from "next"
import DailyEdgeDeletion from "@/components/dailyedge-deletion"

export const metadata: Metadata = {
  title: "Account & Data Deletion | DailyEdge AI",
  description: "Official Google Play compliant account and data deletion portal for DailyEdge AI. Request immediate deletion of your personal profile, coaching sessions, voice analytics, and chat records.",
  keywords: [
    "DailyEdge AI",
    "Account Deletion",
    "Delete User",
    "Data Safety",
    "Google Play",
    "Privacy",
    "Joshua Wise",
    "Wiseking"
  ],
  robots: "index, follow",
}

export default function DeleteUserPage() {
  return <DailyEdgeDeletion />
}
