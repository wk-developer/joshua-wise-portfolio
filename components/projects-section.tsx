"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Github } from "lucide-react"


export function ProjectsSection() {
  const projects = [
    {
      title: "DailyEdge AI",
      description:
        "AI-powered coaching platform for Gen Z and millennials using SpeechSynthesis technology. Freemium model with 50+ beta users and 60% daily engagement.",
      image: "/dailyedge.png",
      tags: ["AI", "SaaS", "React Native", "Firebase"],
      liveUrl: "https://dailyedgeapp.store/",
      githubUrl: "https://github.com/wk-developer",
    },
    {
      title: "Dino Trip",
      description:
        "An immersive mobile game featuring prehistoric adventures with stunning 2D graphics and engaging gameplay mechanics.",
      image: "/dino trip.jpg",
      tags: ["Mobile Game", "Gdevelop", "2D Graphics"],
      liveUrl: "#https://wk-dev.itch.io/ultimate-dinosaur",
      githubUrl: "https://github.com/wk-developer",
    },
    {
      title: "Block Candy",
      description:
        "A colorful action game that combines classic block-smashing mechanics with modern mobile gaming features.",
      image: "/block candy.png",
      tags: ["Action Game", "Mobile", "Casual"],
      liveUrl: "https://wk-dev.itch.io/block-candy",
      githubUrl: "https://github.com/wk-developer",
    },
    {
      title: "Space Gem",
      description:
        "Made with a smartphone no computer needed no code need over 400+ students has learn how to do thesame.",
      image: "/space gem.jpg",
      tags: ["Action", "2D Modeling", "Endless"],
      liveUrl: "https://wk-dev.itch.io/space-gem",
      githubUrl: "https://github.com/wk-developer",
    },
    {
      title: "Udemy Course",
      description: "Space Gem online course with hundreds of students learning mobile game development from scratch.",
      image: "/udemy.png",
      tags: ["Education", "Course", "Mobile Dev"],
      liveUrl: "https://www.udemy.com/course/learn-how-to-make-games-with-your-smartphone/#:~:text=From%20understanding%20the%20basics%20of,games%20using%20just%20their%20phone.",
      githubUrl: "https://github.com/wk-developer",
    },
    {
      title: "Brief.url",
      description: "Innovative URL shortener with QR code generation, analytics, and custom branding features.",
      image: "/briefurl.png",
      tags: ["Web App", "SaaS", "Tools"],
      liveUrl: "https://b-url.onrender.com/",
      githubUrl: "https://github.com/wk-developer",
    },
  ]

  return (
    <section id="projects" className="py-20 relative">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 text-balance">
            Featured <span className="text-primary">Projects</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-pretty">
            From mobile games to educational content and innovative web tools, here's a showcase of my creative work.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <Card
              key={project.title}
              className="glass-card hover:scale-105 transition-all duration-300 group overflow-hidden"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="relative overflow-hidden">
                <img
                  src={project.image || "/placeholder.svg"}
                  alt={project.title}
                  className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </div>

              <CardHeader>
                <CardTitle className="text-foreground group-hover:text-primary transition-colors">
                  {project.title}
                </CardTitle>
                <CardDescription className="text-muted-foreground">{project.description}</CardDescription>
              </CardHeader>

              <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 text-xs bg-primary/20 text-primary rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Button size="sm" className="flex-1" asChild>
                    <a href={project.liveUrl} className="flex items-center gap-2">
                      <ExternalLink className="w-4 h-4" />
                      View
                    </a>
                  </Button>
                  <Button size="sm" variant="outline" asChild>
                    <a href={project.githubUrl}>
                      <Github className="w-4 h-4" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
