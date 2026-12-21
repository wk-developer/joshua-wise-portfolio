import type { Metadata } from "next"
import FlowiePrivacy from "@/components/flowie-privacy"

export const metadata: Metadata = {
  title: "Privacy Policy | Flowienote: Notes, Tasks & Progress Tracker",
  description: "Privacy Policy for Flowienote, a local-first mobile note-taking, task tracking, and progress management app. Learn about how your data is stored locally and processed transients with Gemini API.",
  keywords: ["Flowienote", "Flowie", "Privacy Policy", "Notes", "Tasks", "Progress Tracker", "Local-first", "Gemini API", "Wiseking"],
  authors: [{ name: "Joshua Wise" }],
  robots: "index, follow",
}

export default function FlowieNotePrivacyPage() {
  return <FlowiePrivacy />
}
