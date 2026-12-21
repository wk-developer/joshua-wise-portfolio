"use client"

import * as React from "react"
import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Mail,
  Phone,
  Linkedin,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from "lucide-react"

const INTEREST_OPTIONS = [
  "Hire Me / Job Opportunity",
  "Website Development",
  "Mobile App Development",
  "Game Development",
  "AI Engineering / AI Integration",
  "Startup Collaboration",
  "Freelance Project",
  "Other",
]

const BUDGET_OPTIONS = [
  "< $2,500",
  "$2,500 – $5,000",
  "$5,000 – $10,000",
  "$10,000+",
  "Flexible / To be discussed",
]

export function WorkWithMeSection() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    interest: "",
    budget: "",
    message: "",
  })

  const [botcheck, setBotcheck] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errorMessage) setErrorMessage(null)
  }

  const handleSelectChange = (field: "interest" | "budget", value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errorMessage) setErrorMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Spam honeypot detection
    if (botcheck) {
      setIsSuccess(true)
      return
    }

    // Client-side validation
    if (!formData.name.trim()) {
      setErrorMessage("Please enter your name.")
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email.trim())) {
      setErrorMessage("Please enter a valid email address.")
      return
    }

    if (!formData.interest) {
      setErrorMessage("Please select what you are interested in.")
      return
    }

    if (!formData.message.trim() || formData.message.trim().length < 10) {
      setErrorMessage("Please provide a short message or description (min 10 characters).")
      return
    }

    setIsSubmitting(true)
    setErrorMessage(null)

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: "9fdbcb5f-43e2-4dd3-b487-d1e01a5e2634",
          subject: `New Project / Hire Inquiry: ${formData.interest} from ${formData.name}`,
          from_name: formData.name,
          name: formData.name,
          email: formData.email,
          company: formData.company || "Not specified",
          interest: formData.interest,
          budget: formData.budget || "Not specified",
          message: formData.message,
        }),
      })

      const data = await response.json()

      if (data.success) {
        setIsSuccess(true)
        setFormData({
          name: "",
          email: "",
          company: "",
          interest: "",
          budget: "",
          message: "",
        })
      } else {
        setErrorMessage(data.message || "Failed to deliver message. Please try again or email directly.")
      }
    } catch {
      setErrorMessage("Network error occurred. Please check your connection or reach out via email.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const directContacts = [
    {
      label: "Email Me",
      detail: "w.kdevs@gmail.com",
      href: "mailto:w.kdevs@gmail.com",
      icon: Mail,
    },
    {
      label: "LinkedIn",
      detail: "Connect professionally",
      href: "https://www.linkedin.com/in/joshua-wise-azubuike",
      icon: Linkedin,
      external: true,
    },
    {
      label: "Call Me",
      detail: "+234 814 000 1892",
      href: "tel:+2348140001892",
      icon: Phone,
    },
  ]

  return (
    <section id="hire" className="py-20 md:py-28 relative overflow-hidden bg-muted/20">
      {/* Background ambient lighting matching site identity */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/[0.03] to-transparent pointer-events-none" />
      <div
        className="absolute top-1/4 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl pointer-events-none animate-pulse-neon"
        style={{ animationDuration: "6s" }}
      />
      <div
        className="absolute bottom-1/4 right-10 w-80 h-80 bg-primary/5 rounded-full blur-3xl pointer-events-none animate-pulse-neon"
        style={{ animationDuration: "8s" }}
      />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14 md:mb-20">

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-balance tracking-tight">
            Have an idea? Let&apos;s build something{" "}
            <span className="text-primary animate-text-glow font-black">great.</span>
          </h2>

          <p className="text-base sm:text-lg md:text-xl text-muted-foreground text-pretty max-w-2xl mx-auto leading-relaxed">
            Whether you&apos;re looking for a developer, need help bringing a product to life, or want to
            explore a collaboration, I&apos;d love to hear from you.
          </p>
        </div>

        {/* Form Container */}
        <div className="max-w-3xl mx-auto">
          <Card className="glass-card border-primary/15 shadow-xl hover:shadow-2xl transition-all duration-500 rounded-2xl md:rounded-3xl overflow-hidden backdrop-blur-xl">
            <CardContent className="p-6 sm:p-10 md:p-12">
              {isSuccess ? (
                <div className="py-12 px-4 text-center animate-in fade-in zoom-in-95 duration-500 space-y-6">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mx-auto border border-emerald-500/20 shadow-md">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-bold text-foreground">Message Sent Successfully!</h3>
                    <p className="text-muted-foreground max-w-md mx-auto text-sm sm:text-base">
                      Thank you for reaching out. I have received your message and will get back to you within 24 hours.
                    </p>
                  </div>
                  <div className="pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setIsSuccess(false)}
                      className="rounded-xl px-6 gap-2 hover:bg-primary/5 transition-colors"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Send Another Message
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {/* Honeypot Spam Protection */}
                  <input
                    type="checkbox"
                    name="botcheck"
                    checked={botcheck}
                    onChange={(e) => setBotcheck(e.target.checked)}
                    className="hidden"
                    style={{ display: "none" }}
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  {/* Error Notification */}
                  {errorMessage && (
                    <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 text-sm flex items-start gap-3 animate-in fade-in duration-200">
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <div className="flex-1 font-medium">{errorMessage}</div>
                    </div>
                  )}

                  {/* Name and Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label htmlFor="name" className="text-sm font-medium text-foreground flex items-center gap-1">
                        Full Name <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="name"
                        name="name"
                        placeholder="Joshua Oluebube"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        disabled={isSubmitting}
                        className="h-12 glass border-primary/20 rounded-xl focus-visible:ring-primary/20 transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-2">
                      <label htmlFor="email" className="text-sm font-medium text-foreground flex items-center gap-1">
                        Email Address <span className="text-red-500">*</span>
                      </label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="you@domain.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        disabled={isSubmitting}
                        className="h-12 glass border-primary/20 rounded-xl focus-visible:ring-primary/20 transition-all duration-200"
                      />
                    </div>
                  </div>

                  {/* Company / Organization (optional) */}
                  <div className="space-y-2">
                    <label htmlFor="company" className="text-sm font-medium text-foreground flex items-center justify-between">
                      <span>Company / Organization</span>
                      <span className="text-xs text-muted-foreground font-normal">Optional</span>
                    </label>
                    <Input
                      id="company"
                      name="company"
                      placeholder="Your company or studio name"
                      value={formData.company}
                      onChange={handleInputChange}
                      disabled={isSubmitting}
                      className="h-12 glass border-primary/20 rounded-xl focus-visible:ring-primary/20 transition-all duration-200"
                    />
                  </div>

                  {/* Interest (Dropdown) & Budget (Optional Dropdown) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground flex items-center gap-1">
                        What are you interested in? <span className="text-red-500">*</span>
                      </label>
                      <Select
                        value={formData.interest}
                        onValueChange={(val) => handleSelectChange("interest", val)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger className="h-12 w-full glass border-primary/20 rounded-xl focus-visible:ring-primary/20 text-left">
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                        <SelectContent className="glass-card border-primary/20 rounded-xl backdrop-blur-xl">
                          {INTEREST_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option} className="rounded-lg py-2.5 cursor-pointer">
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-foreground flex items-center justify-between">
                        <span>Project Budget</span>
                        <span className="text-xs text-muted-foreground font-normal">Optional</span>
                      </label>
                      <Select
                        value={formData.budget}
                        onValueChange={(val) => handleSelectChange("budget", val)}
                        disabled={isSubmitting}
                      >
                        <SelectTrigger className="h-12 w-full glass border-primary/20 rounded-xl focus-visible:ring-primary/20 text-left">
                          <SelectValue placeholder="Select budget range" />
                        </SelectTrigger>
                        <SelectContent className="glass-card border-primary/20 rounded-xl backdrop-blur-xl">
                          {BUDGET_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option} className="rounded-lg py-2.5 cursor-pointer">
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Message / Project Description */}
                  <div className="space-y-2">
                    <label htmlFor="message" className="text-sm font-medium text-foreground flex items-center gap-1">
                      Message / Project Description <span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      placeholder="Tell me about your idea, scope, timeline, and goals..."
                      value={formData.message}
                      onChange={handleInputChange}
                      required
                      rows={5}
                      disabled={isSubmitting}
                      className="glass border-primary/20 rounded-xl min-h-36 focus-visible:ring-primary/20 transition-all duration-200 resize-y"
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-14 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base rounded-xl shadow-lg hover:shadow-xl hover:shadow-primary/20 transition-all duration-300 group hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                      </>
                    )}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>

          {/* Direct Contact Options */}
          <div className="mt-12 pt-8 border-t border-border/60">
            <div className="text-center mb-6">
              <span className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                Direct Contact &amp; Profiles
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {directContacts.map((contact) => (
                <a
                  key={contact.label}
                  href={contact.href}
                  target={contact.external ? "_blank" : undefined}
                  rel={contact.external ? "noopener noreferrer" : undefined}
                  className="glass-card border-primary/15 hover:border-primary/30 p-4 rounded-xl flex items-center gap-3.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md group"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300 shrink-0">
                    <contact.icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors flex items-center gap-1">
                      <span>{contact.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
                    </div>
                    <div className="text-xs text-muted-foreground truncate">{contact.detail}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

