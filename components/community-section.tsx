"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { MessageCircle, Youtube, Users, BookOpen } from "lucide-react"

export function CommunitySection() {
  const communityStats = [
    { icon: Users, label: "Students Taught", value: "10,000+" },
    { icon: Youtube, label: "YouTube Subscribers", value: "100+" },
    { icon: MessageCircle, label: "WhatsApp Members", value: "1,200+" },
    { icon: BookOpen, label: "Courses Created", value: "15+" },
  ]

  return (
    <section id="community" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-sky-200/60 via-sky-100/40 to-sky-300/30" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
            Join the <span className="text-accent">Community</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            Connect with fellow developers, get exclusive content, and be part of a growing community of mobile game
            creators.
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {communityStats.map((stat, index) => (
            <Card
              key={stat.label}
              className="glass-card text-center hover:scale-105 transition-all duration-300"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <CardContent className="p-6">
                <div className="mb-3 flex justify-center">
                  <stat.icon className="w-8 h-8 text-accent" />
                </div>
                <div className="text-2xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Community Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="glass-card hover:scale-105 transition-all duration-300">
            <CardHeader className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="p-3 bg-red-500/20 rounded-full">
                  <Youtube className="w-8 h-8 text-red-500" />
                </div>
              </div>
              <CardTitle className="text-2xl">YouTube Channel</CardTitle>
              <CardDescription>Free tutorials, game development tips, and behind-the-scenes content</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground mb-6 text-pretty">
                Subscribe for weekly videos covering mobile game development, tool reviews, and step-by-step tutorials
                for beginners.
              </p>
              <Button className="bg-red-500 hover:bg-red-600 text-white" asChild>
                <a href="https://www.youtube.com/channel/UCuxYS741Sp_d4-Apx9ojX2g" target="_blank" rel="noopener noreferrer">
                  Subscribe Now
                </a>
              </Button>
            </CardContent>
          </Card>

          <Card className="glass-card hover:scale-105 transition-all duration-300">
            <CardHeader className="text-center">
              <div className="mb-4 flex justify-center">
                <div className="p-3 bg-green-500/20 rounded-full">
                  <MessageCircle className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <CardTitle className="text-2xl">WhatsApp Group</CardTitle>
              <CardDescription>Exclusive community for course students and active developers</CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground mb-6 text-pretty">
                Get direct access to me and fellow developers. Share your projects, ask questions, and collaborate on
                exciting game ideas.
              </p>
              <Button className="bg-green-500 hover:bg-green-600 text-white" asChild>
                <a href="https://chat.whatsapp.com/FUkvRodzDdqIn2zCWmMrRm">Join the Group</a>
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <p className="text-muted-foreground text-lg text-pretty">
            Ready to start your game development journey?
            <br />
            <span className="text-primary font-semibold">Let's build something amazing together!</span>
          </p>
        </div>
      </div>
    </section>
  )
}
