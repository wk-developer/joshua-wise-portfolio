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
            <span className="text-primary animate-glow">DailyEdge</span> AI
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Revolutionary AI-powered coaching platform designed for Gen Z and millennials, using cutting-edge
            SpeechSynthesis technology to deliver personalized wellness experiences.
          </p>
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
                $120K Funding
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Successfully secured $120,000 in funding to accelerate development and scale our AI-powered coaching
                platform to reach more users.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="text-center">
          <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
            Learn More About DailyEdge AI
          </Button>
        </div>
      </div>
    </section>
  )
}
