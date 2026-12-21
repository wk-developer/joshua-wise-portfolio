"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Github, Play, Gamepad2, Download, Calendar } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DEFAULT_SITE_CONTENT, type ProjectItem } from "@/lib/site-content"

interface ProjectsSectionProps {
  initialProjects?: ProjectItem[]
  calendlyUrl?: string
}

export function ProjectsSection({ initialProjects, calendlyUrl }: ProjectsSectionProps) {
  const [activeGame, setActiveGame] = useState<{
    title: string
    liveUrl: string
    embedUrl?: string
    image?: string
    description?: string
  } | null>(null)
  const projects = initialProjects ?? DEFAULT_SITE_CONTENT.projects
  const activeCalendly = calendlyUrl || DEFAULT_SITE_CONTENT.settings.calendlyUrl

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
                  {project.embedUrl ? (
                    <Button
                      size="sm"
                      className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-1.5 font-medium shadow-sm hover:shadow-md transition-all"
                      onClick={() =>
                        setActiveGame({
                          title: project.title,
                          liveUrl: project.liveUrl,
                          embedUrl: project.embedUrl,
                          description: project.description,
                        })
                      }
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span className="text-xs sm:text-sm font-medium">Play</span>
                    </Button>
                  ) : project.liveUrl.includes("itch.io") ? (
                    <Button size="sm" className="flex-1" asChild>
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-xs sm:text-sm font-medium">Download on Itch</span>
                      </a>
                    </Button>
                  ) : project.liveUrl.includes("play.google.com") ? (
                    <Button size="sm" className="flex-1" asChild>
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                          <path d="M3.609 1.814L13.792 12 3.61 22.186a2.215 2.215 0 0 1-.61-.318c-.37-.294-.6-.745-.6-1.246V3.378c0-.501.23-.952.6-1.246.183-.146.39-.253.609-.318zm11.235 11.234l2.585-2.585-11.45-6.611 8.865 9.196zm2.585-2.585l2.678 1.546c.866.5.866 1.314 0 1.814l-2.678 1.546-2.227-2.227 2.227-2.679zm-3.637 3.637l-8.865 9.196 11.45-6.611-2.585-2.585z" />
                        </svg>
                        <span className="text-xs sm:text-sm font-medium">Get on Playstore</span>
                      </a>
                    </Button>
                  ) : (
                    <Button size="sm" className="flex-1" asChild>
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-2"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-xs sm:text-sm font-medium">View</span>
                      </a>
                    </Button>
                  )}

                  <Button size="sm" variant="outline" asChild>
                    <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" aria-label="GitHub Repository">
                      <Github className="w-4 h-4" />
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-14 text-center">
          <div className="inline-flex flex-col sm:flex-row items-center gap-4 px-6 py-4 rounded-2xl border border-border/80 bg-card/60 shadow-sm">
            <span className="text-sm font-medium text-foreground">
              Want a custom system like Shalom Medical, an AI platform, or a game?
            </span>
            <div className="flex items-center gap-2">
              <Button size="sm" className="gap-1.5" asChild>
                <a href={activeCalendly} target="_blank" rel="noopener noreferrer">
                  <Calendar className="w-3.5 h-3.5" />
                  Book 30-Min Call
                </a>
              </Button>
              <Button size="sm" variant="outline" asChild>
                <a href="#hire">Request Quote</a>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* In-Site Game Player Modal */}
      <Dialog open={!!activeGame} onOpenChange={(open) => !open && setActiveGame(null)}>
        <DialogContent className="max-w-3xl w-[92vw] p-4 sm:p-6 bg-card/95 backdrop-blur-2xl border-primary/20 rounded-2xl shadow-2xl">
          <DialogHeader className="mb-2">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pr-8">
              <div>
                <DialogTitle className="text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Gamepad2 className="w-5 h-5 text-primary" />
                  {activeGame?.title}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Playing directly on wiseking.me
                </DialogDescription>
              </div>

              {activeGame && (
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" asChild className="text-xs gap-1.5 h-8">
                    <a href={activeGame.liveUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open on Itch.io
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </DialogHeader>

          {/* Game Frame Container */}
          <div className="relative w-full aspect-[4/3] sm:aspect-[16/9] max-h-[70vh] bg-black rounded-xl overflow-hidden border border-border/50 shadow-inner flex items-center justify-center">
            {activeGame && activeGame.embedUrl ? (
              <iframe
                src={activeGame.embedUrl}
                title={activeGame.title}
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; gamepad; focus-without-user-activation *"
                allowFullScreen
              />
            ) : (
              <div className="text-center p-6 sm:p-10 max-w-md mx-auto space-y-4">
                <div className="w-16 h-16 rounded-full bg-primary/20 text-primary flex items-center justify-center mx-auto border border-primary/30">
                  <Gamepad2 className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">{activeGame?.title}</h3>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Itch.io blocks embedding public store links for security. To play directly inside this frame, use your Itch.io <strong>Embed Code URL</strong> (from Itch.io &rarr; Distribute &rarr; Embed game).
                  </p>
                </div>
                <div className="pt-2">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold gap-2 shadow-lg hover:shadow-primary/20" asChild>
                    <a href={activeGame?.liveUrl} target="_blank" rel="noopener noreferrer">
                      <Play className="w-4 h-4 fill-current" />
                      Play on Itch.io
                    </a>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
