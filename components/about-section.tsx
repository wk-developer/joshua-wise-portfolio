"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Smartphone, Users, Trophy, Brain } from "lucide-react"

export function AboutSection() {
  const achievements = [
    {
      icon: Brain,
      title: "AI Engineering",
      description:
        "Building cutting-edge AI-powered platforms like DailyEdge AI with advanced SpeechSynthesis technology.",
    },
    {
      icon: Smartphone,
      title: "Mobile-First Development",
      description: "Pioneering game development using just smartphones, making game creation accessible to everyone.",
    },
    {
      icon: Users,
      title: "Teaching Thousands",
      description: "Educated over 10,000 students through online courses and tutorials on mobile game development.",
    },
    {
      icon: Trophy,
      title: "Startup Success",
      description: "Founded DailyEdge AI with $120K funding and Techstars mentorship, serving 50+ beta users.",
    },
  ]

  const technicalSkills = [
    "JavaScript",
    "TypeScript",
    "React",
    "Next.js",
    "Firebase",
    "MongoDB",
    "Web3",
    "GDevelop",
    "React Native",
    "Flutter",
    "FlutterFlow",
    "Dart",
    "HTML5",
    "CSS3",
    "Figma",
    "REST API",
    "AI/ML",
  ]

  return (
    <section id="about" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-r from-sky-100/80 via-sky-200/40 to-sky-300/20" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* About Content */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
              About <span className="text-primary">Joshua wise</span>
            </h2>

            <div className="space-y-6 text-lg text-muted-foreground">
              <p className="text-pretty">
                {"I\'m Joshua Oluebube Azubuike My brand name is wiseking I'm also known as wkplaygames\nI\'m a passionate entrepreneur, game developer, mobile app/web builder, and AI engineer who founded DailyEdge AI - an innovative AI-powered coaching platform designed for Gen Z and millennials. My journey combines creativity with cutting-edge technology to solve real-world problems."}
              </p>

              <p className="text-pretty">
                I like to put myself through challenges like building a full mobile game using just a smartphone without 
                a computer, and just to make it feel like a legit income game I added google ads to it. then after i have
                mastered the act i put it on udemy as a course to teach others how to do same, now i have over 400+ students
                worldwide learning from my courses.

              </p>

              <p className="text-pretty">
                Beyond AI and web/app development,my favorite game i have made so far is candy block. I start creating games in 4th
                grade on paper influcence by big bother, made my first digital game in 2019 using game factory engine.
                I will continue to push the boundaries of what's possible with cutting-edge technology development and AI integration.
              </p>

              <p className="text-pretty">
                Born in 1998-09-11 love building always learning.
              </p>
            </div>

            <div className="mt-8">
              <h3 className="text-xl font-semibold mb-4 text-foreground">Technical Expertise</h3>
              <div className="flex flex-wrap gap-2">
                {technicalSkills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="text-xs">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {achievements.map((achievement, index) => (
              <Card
                key={achievement.title}
                className="glass-card hover:scale-105 transition-all duration-300"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <CardContent className="p-6 text-center">
                  <div className="mb-4 flex justify-center">
                    <div className="p-3 bg-secondary/100 rounded-full">
                      <achievement.icon className="w-8 h-8 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold mb-2 text-foreground">{achievement.title}</h3>
                  <p className="text-sm text-muted-foreground text-pretty">{achievement.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
