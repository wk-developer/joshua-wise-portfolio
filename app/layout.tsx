import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { Toaster } from "@/components/ui/toaster"
import { CartProvider } from "@/components/cart-context"
import "./globals.css"

export const metadata: Metadata = {
  title: "WiseKing - Game Developer & Course Creator",
  description:
    "Creative game developer, course creator, and founder of Brief.url. Building the future of AI and digital tools.",
  // generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
        <script src="https://js.paystack.co/v1/inline.js"></script>
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Suspense fallback={null}>
          <CartProvider>
            {children}
          </CartProvider>
        </Suspense>
        <Toaster />
        <Analytics />
      </body>
    </html>
  )
}
