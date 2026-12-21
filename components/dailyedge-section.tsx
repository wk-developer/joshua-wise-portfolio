"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Brain, TrendingUp, DollarSign, Mic, Target } from "lucide-react"

export function DailyEdgeSection() {
  return (
    <section id="dailyedge" className="py-24 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 text-sm font-medium">
            AI-Powered Innovation
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold mb-6 text-balance">
            <span className="text-primary animate-text-glow">DailyEdge</span> AI
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty mb-8">
            Revolutionary AI-powered coaching platform designed for Gen Z and millennials, using cutting-edge
            SpeechSynthesis technology to deliver personalized wellness experiences.
          </p>
          <div className="flex justify-center">
            <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-lg hover:shadow-primary/25 transition-all text-base px-8" asChild>
              <a
                href="https://play.google.com/store/apps/details?id=com.wiseking.dailyedge&pcampaignid=web_share"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186a2.215 2.215 0 0 1-.61-.318c-.37-.294-.6-.745-.6-1.246V3.378c0-.501.23-.952.6-1.246.183-.146.39-.253.609-.318zm11.235 11.234l2.585-2.585-11.45-6.611 8.865 9.196zm2.585-2.585l2.678 1.546c.866.5.866 1.314 0 1.814l-2.678 1.546-2.227-2.227 2.227-2.679zm-3.637 3.637l-8.865 9.196 11.45-6.611-2.585-2.585z"/>
                </svg>
                Get on Playstore
              </a>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {/* Platform Overview */}
          <Card className="glass-card border-primary/20">
            <CardHeader>
              <Brain className="w-12 h-12 text-primary mb-4" />
              <CardTitle>AI-Powered Coaching</CardTitle>
              <CardDescription>
                Advanced SpeechSynthesis technology delivering personalized coaching experiences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mic className="w-4 h-4 text-accent" />
                  <span className="text-sm">Voice-enabled interactions</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-accent" />
                  <span className="text-sm">Personalized goal tracking</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Success Metrics */}
          <Card className="glass-card border-secondary/20">
            <CardHeader>
              <TrendingUp className="w-12 h-12 text-secondary mb-4" />
              <CardTitle>Beta Success</CardTitle>
              <CardDescription>Impressive engagement metrics from our beta launch</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active Users</span>
                  <Badge variant="outline">50+</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Morning Check-ins</span>
                  <Badge variant="outline">60%</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Evening Reflections</span>
                  <Badge variant="outline">30%</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Business Model */}
          <Card className="glass-card border-accent/20">
            <CardHeader>
              <DollarSign className="w-12 h-12 text-accent mb-4" />
              <CardTitle>Freemium Model</CardTitle>
              <CardDescription>Accessible coaching with premium features for enhanced experience</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Free Tier</span>
                  <Badge variant="secondary">Basic Coaching</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Premium</span>
                  <Badge className="bg-primary text-primary-foreground">$5/month</Badge>
                </div>
                <div className="text-xs text-muted-foreground mt-2">B2B potential for workplace wellness programs</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Funding & Mentorship */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-primary" />
                Techstars Mentorship
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Backed by Techstars accelerator program, receiving world-class mentorship and guidance from industry
                leaders in AI and wellness technology.
              </p>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-6 h-6 text-accent" />
                $0 Funding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Currently in the process of securing funding to accelerate development and scale our AI-powered coaching
                platform to reach more users.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Button size="lg" variant="outline" asChild>
            <a href="/privacy/dailyedge">
              DailyEdge AI Privacy & Terms
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
