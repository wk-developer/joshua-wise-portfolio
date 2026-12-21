import type { Metadata } from "next"
import FlowiePrivacy from "@/components/flowie-privacy"

export const metadata: Metadata = {
  title: "Privacy Policy | Flowie: Notes, Tasks & Progress Tracker",
  description: "Privacy Policy for Flowie, a local-first mobile note-taking, task tracking, and progress management app. Learn about how your data is stored locally and processed transients with Gemini API.",
  keywords: ["Flowie", "Privacy Policy", "Notes", "Tasks", "Progress Tracker", "Local-first", "Gemini API", "Wiseking"],
  authors: [{ name: "Joshua Wise" }],
  robots: "index, follow",
}

export default function FlowiePrivacyAlternatePage() {
  return <FlowiePrivacy />
}
