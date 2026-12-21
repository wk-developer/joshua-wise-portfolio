"use client"

import type React from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Youtube, Github, Link, Gamepad2 } from "lucide-react"
import { useState } from "react"

export function ContactSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")
    setIsSuccess(false)

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "9fdbcb5f-43e2-4dd3-b487-d1e01a5e2634",
          name: formData.name,
          email: formData.email,
          message: formData.message,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setIsSuccess(true)
        setFormData({ name: "", email: "", message: "" })
      } else {
        setError("Something went wrong. Please try again.")
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const socialLinks = [
    {
      icon: Youtube,
      label: "YouTube",
      href: "https://www.youtube.com/channel/UCuxYS741Sp_d4-Apx9ojX2g",
      color: "text-red-500 hover:text-red-400",
    },
    {
      icon: Github,
      label: "GitHub",
      href: "https://github.com/wk-developer",
      color: "text-foreground hover:text-primary",
    },
    {
      icon: Gamepad2,
      label: "Itch.io",
      href: "https://wk-dev.itch.io/",
      color: "text-pink-500 hover:text-pink-400",
    },
    {
      icon: Link,
      label: "Linktree",
      href: "/linktree",
      color: "text-green-500 hover:text-green-400",
    },
  ]

  return (
    <section id="contact" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-t from-background via-primary/5 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
            Let's <span className="text-primary">Connect</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Have a project idea? Want to collaborate? Or just want to say hello? I'd love to hear from you!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Form */}
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-2xl text-center">Send a Message</CardTitle>
              <CardDescription className="text-center">I'll get back to you within 24 hours</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Input
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="glass border-primary/30"
                    required
                  />
                </div>
                <div>
                  <Input
                    type="email"
                    placeholder="Your Email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="glass border-primary/30"
                    required
                  />
                </div>
                <div>
                  <Textarea
                    placeholder="Your Message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="glass border-primary/30 min-h-32"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-primary hover:bg-primary/90 animate-glow"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Sending..." : "Send Message"}
                </Button>

                {isSuccess && (
                  <div className="text-green-600 text-center font-medium">
                    Message sent successfully! I'll get back to you soon.
                  </div>
                )}

                {error && (
                  <div className="text-red-600 text-center font-medium">
                    {error}
                  </div>
                )}
              </form>
            </CardContent>
          </Card>

          {/* Social Links & Info */}
          <div className="space-y-8">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl text-center">Follow Me</CardTitle>
                <CardDescription className="text-center">
                  Stay updated with my latest projects and tutorials
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {socialLinks.map((link) => (
                    <Button
                      key={link.label}
                      variant="outline"
                      className="glass-card border-primary/30 hover:bg-primary/10 h-16 bg-transparent"
                      asChild
                    >
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex flex-col items-center gap-2"
                      >
                        <link.icon className={`w-6 h-6 ${link.color}`} />
                        <span className="text-sm">{link.label}</span>
                      </a>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-xl">Quick Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-primary mb-2">Response Time</h4>
                  <p className="text-muted-foreground text-sm">Usually within 24 hours</p>
                </div>
                <div>
                  <h4 className="font-semibold text-primary mb-2">Best For</h4>
                  <p className="text-muted-foreground text-sm">
                    Collaboration opportunities, course inquiries, and project discussions
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-primary mb-2">Time Zone</h4>
                  <p className="text-muted-foreground text-sm">WST (Western Standard Time)</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 pt-8 border-t border-border space-y-3">
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} Joshua Wise (wk-developer). Built with passion for indie game development & AI tools.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <a href="/privacy/candy-rush" className="hover:text-primary transition-colors">Candy Rush Policy</a>
            <span>•</span>
            <a href="/privacy/flowie" className="hover:text-primary transition-colors">Flowie Privacy</a>
            <span>•</span>
            <a href="/privacy/dailyedge" className="hover:text-primary transition-colors">DailyEdge AI Privacy</a>
            <span>•</span>
            <a href="/deleteuser" className="text-red-400 hover:text-red-300 transition-colors">DailyEdge Account Deletion</a>
          </div>
        </div>
      </div>
    </section>
  )
}
