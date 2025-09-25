"use client"

import { Button } from "@/components/ui/button"
import { ArrowDown, Sparkles, Code, Gamepad2 } from "lucide-react"
import { useEffect, useState } from "react"

export function HeroSection() {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [])

  return (
    <section className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-muted/30 to-secondary/20">
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,oklch(0.15_0_0_/_0.05),transparent_70%)]"
          style={{
            transform: `translate(${mousePosition.x * 0.02}px, ${mousePosition.y * 0.02}px)`,
          }}
        />
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-10 w-2 h-2 bg-primary/20 rounded-full animate-float" />
        <div
          className="absolute top-40 right-20 w-3 h-3 bg-primary/30 rounded-full animate-float"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute bottom-40 left-20 w-1 h-1 bg-primary/40 rounded-full animate-float"
          style={{ animationDelay: "2s" }}
        />
        <div
          className="absolute bottom-20 right-10 w-2 h-2 bg-primary/25 rounded-full animate-float"
          style={{ animationDelay: "0.5s" }}
        />
      </div>

      <div className="container mx-auto px-4 text-center relative z-10">
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-center mb-8 md:mb-16 space-x-8 mt-8 md:mt-16">
            <div className="p-3 rounded-full bg-primary/10 backdrop-blur-sm animate-float">
              <Code className="w-6 h-6 text-primary" />
            </div>
            <div
              className="p-3 rounded-full bg-primary/10 backdrop-blur-sm animate-float"
              style={{ animationDelay: "0.5s" }}
            >
              <Gamepad2 className="w-6 h-6 text-primary" />
            </div>
            <div
              className="p-3 rounded-full bg-primary/10 backdrop-blur-sm animate-float"
              style={{ animationDelay: "1s" }}
            >
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-bold mb-8 text-balance leading-none">
            <span className="text-foreground">Wise</span>
            <span className="text-primary animate-text-glow font-black tracking-tight">king</span>
          </h1>

          <div className="text-lg sm:text-xl md:text-2xl lg:text-3xl text-muted-foreground mb-8 font-medium">
            <span className="inline-block animate-pulse">Visionary Entrepreneur</span>
            <span className="mx-2 text-primary">•</span>
            <span className="inline-block animate-pulse" style={{ animationDelay: "0.5s" }}>
              Game Developer
            </span>
            <span className="mx-2 text-primary">•</span>
            <span className="inline-block animate-pulse" style={{ animationDelay: "1s" }}>
              AI Engineer
            </span>
          </div>

          <p className="text-base sm:text-lg md:text-xl text-muted-foreground mb-8 md:mb-12 max-w-3xl mx-auto text-pretty leading-relaxed">
            Founder of <span className="text-primary font-semibold">DailyEdge AI</span>, architecting the future of
            digital experiences through innovative game development, cutting-edge AI solutions, and transformative
            coaching platforms that empower the next generation.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-8 md:mb-16">
            <Button
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground animate-glow px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
              asChild
            >
              <a href="#projects">View My Work</a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="glass-card border-primary/50 hover:bg-primary/10 bg-transparent px-8 py-4 text-lg font-semibold hover:border-primary transition-all duration-300"
              asChild
            >
              <a href="#about">Learn More</a>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-2xl mx-auto mb-8 md:mb-16">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">290+</div>
              <div className="text-sm text-muted-foreground">Beta Users</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">$1K/m</div>
              <div className="text-sm text-muted-foreground"> Income Stream   </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">90%</div>
              <div className="text-sm text-muted-foreground">User Engagement</div>
            </div>
          </div>
        </div>

        <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
          <div className="flex flex-col items-center animate-bounce">
            <span className="text-xs text-muted-foreground mb-2">Scroll to explore</span>
            <ArrowDown className="w-5 h-5 text-muted-foreground" />
          </div>
        </div>
      </div>
    </section>
  )
}
