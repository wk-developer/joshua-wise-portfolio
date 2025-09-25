"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { QrCode, Link, BarChart3, Zap, Download } from "lucide-react"
import { useState, useRef } from "react"
import QRCode from "react-qr-code"
import html2canvas from "html2canvas"

export function FeaturesSection() {
  const [url, setUrl] = useState("")
  const [shortUrl, setShortUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const qrCodeRef = useRef<HTMLDivElement>(null)

  const handleShorten = async () => {
    if (!url) return

    setLoading(true)
    setError("")
    setShortUrl("")

    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      })

      const data = await response.json()

      if (response.ok) {
        setShortUrl(data.shortUrl)
      } else {
        setError(data.error || 'Failed to shorten URL')
      }
    } catch (err) {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const downloadQRCode = async () => {
    if (!qrCodeRef.current) return

    try {
      const canvas = await html2canvas(qrCodeRef.current, {
        backgroundColor: '#ffffff',
        scale: 2, // Higher resolution
      })

      const link = document.createElement('a')
      link.download = 'qrcode.png'
      link.href = canvas.toDataURL()
      link.click()
    } catch (error) {
      console.error('Error downloading QR code:', error)
    }
  }

  const features = [
    {
      icon: Link,
      title: "URL Shortening",
      description: "Create clean, memorable short links for your content",
    },
    {
      icon: QrCode,
      title: "QR Code Generation",
      description: "Instantly generate QR codes for easy mobile sharing",
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Track clicks, locations, and engagement metrics",
    },
    {
      icon: Zap,
      title: "Custom Branding",
      description: "Personalize your links with custom domains and aliases",
    },
  ]

  return (
    <section id="features" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-secondary/5 via-transparent to-primary/5" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
            <span className="text-blue-400">Brief.url</span> Features
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            The ultimate URL shortener with QR code generation and powerful analytics. Try it live below!
          </p>
        </div>

        {/* Live Demo */}
        <div className="max-w-2xl mx-auto mb-16">
          <Card className="glass-card">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl text-primary">Live Demo</CardTitle>
              <CardDescription>Try Brief.url right here</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  placeholder="Enter your long URL here..."
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleShorten()}
                  className="glass border-primary/30"
                  disabled={loading}
                />
                <Button onClick={handleShorten} className="bg-black hover:bg-gray-800 text-white" disabled={loading}>
                  {loading ? 'Shortening...' : 'Shorten'}
                </Button>
              </div>

              {error && (
                <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
                  {error}
                </div>
              )}

              {shortUrl && (
                <div className="p-4 glass-card rounded-lg">
                  <p className="text-sm text-muted-foreground mb-2">Your shortened URL:</p>
                  <div className="flex items-center gap-4">
                    <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-primary font-mono hover:underline">
                      {shortUrl}
                    </a>
                    <div className="flex flex-col items-center gap-2">
                      <div ref={qrCodeRef} className="w-16 h-16 bg-white p-1 rounded flex items-center justify-center border border-gray-200">
                        <QRCode
                          value={shortUrl}
                          size={56}
                          bgColor="#ffffff"
                          fgColor="#000000"
                          level="M"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={downloadQRCode}
                        className="text-xs text-muted-foreground hover:text-primary p-1 h-auto"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="glass-card hover:scale-105 transition-all duration-300 text-center"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6 ">
                <div className="mb-4  flex justify-center">
                  <div className="p-3 bg-secondary/100 rounded-full">
                    <feature.icon className="w-8 h-8 text-black" />
                  </div>
                </div>
                <h3 className="text-lg font-semibold mb-2 text-foreground">{feature.title}</h3>
                <p className="text-sm text-muted-foreground text-pretty">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button size="lg" className="bg-black hover:bg-gray-800 text-white" asChild>
            <a href="https://brief.url" target="_blank" rel="noopener noreferrer">
              Visit Brief.url
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
