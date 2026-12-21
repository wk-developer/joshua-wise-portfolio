import type { Metadata } from "next"
import CandyRushPolicy from "@/components/candy-rush-policy"

export const metadata: Metadata = {
  title: "Privacy Policy & Terms | Candy Rush Mobile Game",
  description: "Official Privacy Policy and Terms of Service for Candy Rush mobile game created by Joshua Wise (Wiseking). Learn about game save data, device permissions, and advertising transparency.",
  keywords: [
    "Candy Rush",
    "Block Candy",
    "Privacy Policy",
    "Terms of Service",
    "Mobile Game",
    "Casual Game",
    "Joshua Wise",
    "Wiseking",
    "Google Play"
  ],
  authors: [{ name: "Joshua Wise" }],
  robots: "index, follow",
}

export default function CandyRushPrivacyPage() {
  return <CandyRushPolicy />
}
