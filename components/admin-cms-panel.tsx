'use client'

import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import type {
  SiteContent,
  ProjectItem,
  ServicePackage,
  DigitalProductItem,
} from '@/lib/site-content'
import {
  Plus,
  Trash2,
  Edit3,
  Save,
  Loader2,
  ArrowUp,
  ArrowDown,
  ArrowUpToLine,
  GripVertical,
  Gamepad2,
  Upload,
} from 'lucide-react'

interface AdminCmsPanelProps {
  mode: 'projects' | 'hero' | 'services'
  getToken: () => Promise<string | null>
}

export function AdminCmsPanel({ mode, getToken }: AdminCmsPanelProps) {
  const { toast } = useToast()
  const [content, setContent] = useState<SiteContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Project modal & drag-reorder state
  const [editingProjectIndex, setEditingProjectIndex] = useState<number | null>(null)
  const [projectDraft, setProjectDraft] = useState<ProjectItem | null>(null)
  const [tagsText, setTagsText] = useState('')
  const [uploadingImage, setUploadingImage] = useState(false)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)
  const [orderDirty, setOrderDirty] = useState(false)

  const handleProjectImageUpload = async (file: File | null) => {
    if (!file || !projectDraft) return
    setUploadingImage(true)
    try {
      const token = await getToken()
      if (!token) throw new Error('Session expired. Please sign in again.')

      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || !data.ok || !data.url) {
        throw new Error(data.error || 'Failed to upload image.')
      }

      setProjectDraft((prev) => (prev ? { ...prev, image: data.url } : prev))
      toast({
        title: 'Image uploaded',
        description: 'Click Save & Publish to update your live site.',
      })
    } catch (err: any) {
      toast({
        title: 'Upload failed',
        description: err?.message || 'Could not upload image.',
        variant: 'destructive',
      })
    } finally {
      setUploadingImage(false)
    }
  }

  const loadContent = useCallback(async () => {
    setLoading(true)
    try {
      const token = await getToken()
      if (!token) return
      const res = await fetch('/api/admin/content', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to load site content')
      }
      setContent(data.content)
    } catch (err: any) {
      toast({
        title: 'Could not load content',
        description: err?.message || 'Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [getToken, toast])

  useEffect(() => {
    loadContent()
  }, [loadContent])

  const saveContent = async (nextContent: SiteContent, successMessage = 'Live site updated!') => {
    setSaving(true)
    try {
      const token = await getToken()
      if (!token) throw new Error('Session expired. Please sign in again.')

      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(nextContent),
      })
      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to save changes')
      }
      setContent(data.content)
      toast({
        title: 'Saved & Published',
        description: successMessage,
      })
    } catch (err: any) {
      toast({
        title: 'Save failed',
        description: err?.message || 'Could not save changes.',
        variant: 'destructive',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !content) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground flex items-center justify-center gap-2 text-sm">
          <Loader2 className="w-4 h-4 animate-spin" />
          Loading site content...
        </CardContent>
      </Card>
    )
  }

  // ==================== PROJECTS EDITOR ====================
  if (mode === 'projects') {
    const openNewProject = () => {
      setEditingProjectIndex(-1)
      setProjectDraft({
        id: `project-${Date.now()}`,
        title: '',
        description: '',
        image: '/placeholder.svg',
        tags: [],
        liveUrl: 'https://',
        githubUrl: 'https://github.com/wk-developer',
        isGame: false,
        embedUrl: '',
      })
      setTagsText('Web App, SaaS')
    }

    const openEditProject = (index: number) => {
      const p = content.projects[index]
      setEditingProjectIndex(index)
      setProjectDraft({ ...p })
      setTagsText((p.tags || []).join(', '))
    }

    const commitProjectDraft = async () => {
      if (!projectDraft || !projectDraft.title.trim()) {
        toast({ title: 'Title required', description: 'Enter a project title.', variant: 'destructive' })
        return
      }
      const cleaned: ProjectItem = {
        ...projectDraft,
        title: projectDraft.title.trim(),
        description: projectDraft.description.trim(),
        image: projectDraft.image.trim() || '/placeholder.svg',
        liveUrl: projectDraft.liveUrl.trim(),
        githubUrl: projectDraft.githubUrl.trim() || 'https://github.com/wk-developer',
        tags: tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        embedUrl: projectDraft.embedUrl?.trim() || undefined,
      }

      const nextProjects = [...content.projects]
      if (editingProjectIndex === -1 || editingProjectIndex === null) {
        nextProjects.unshift(cleaned)
      } else {
        nextProjects[editingProjectIndex] = cleaned
      }

      setProjectDraft(null)
      setEditingProjectIndex(null)
      await saveContent({ ...content, projects: nextProjects }, 'Projects section updated live.')
    }

    const moveProject = (index: number, delta: number) => {
      const target = index + delta
      if (target < 0 || target >= content.projects.length) return
      const next = [...content.projects]
      const [moved] = next.splice(index, 1)
      next.splice(target, 0, moved)
      setContent({ ...content, projects: next })
      setOrderDirty(true)
    }

    const moveProjectToTop = (index: number) => {
      if (index <= 0 || index >= content.projects.length) return
      const next = [...content.projects]
      const [moved] = next.splice(index, 1)
      next.unshift(moved)
      setContent({ ...content, projects: next })
      setOrderDirty(true)
    }

    const handleDropProject = (dropIndex: number) => {
      if (draggedIndex === null || draggedIndex === dropIndex) {
        setDraggedIndex(null)
        setDragOverIndex(null)
        return
      }
      const next = [...content.projects]
      const [moved] = next.splice(draggedIndex, 1)
      next.splice(dropIndex, 0, moved)
      setContent({ ...content, projects: next })
      setOrderDirty(true)
      setDraggedIndex(null)
      setDragOverIndex(null)
    }

    const saveProjectOrder = async () => {
      await saveContent(content, 'Project order saved live.')
      setOrderDirty(false)
    }

    const deleteProject = async (index: number) => {
      const p = content.projects[index]
      if (!window.confirm(`Delete "${p.title}" from your Featured Projects?`)) return
      const next = content.projects.filter((_, i) => i !== index)
      await saveContent({ ...content, projects: next }, `"${p.title}" removed from Projects.`)
    }

    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-xl">Featured Projects ({content.projects.length})</CardTitle>
                <CardDescription>
                  Drag cards to arrange them, click Top to pin a project first, then click Save Order.
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={orderDirty ? 'default' : 'outline'}
                  size="sm"
                  disabled={saving}
                  onClick={saveProjectOrder}
                  className="gap-1.5"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  {orderDirty ? 'Save Order *' : 'Save Order'}
                </Button>
                <Button size="sm" variant={orderDirty ? 'outline' : 'default'} onClick={openNewProject} className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  Add Project
                </Button>
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-3">
            {content.projects.map((project, index) => (
              <div
                key={project.id || `${project.title}-${index}`}
                draggable
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(e) => {
                  e.preventDefault()
                  if (dragOverIndex !== index) setDragOverIndex(index)
                }}
                onDragLeave={() => {
                  if (dragOverIndex === index) setDragOverIndex(null)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  handleDropProject(index)
                }}
                onDragEnd={() => {
                  setDraggedIndex(null)
                  setDragOverIndex(null)
                }}
                className={`p-4 rounded-xl border bg-background flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all cursor-grab active:cursor-grabbing ${
                  draggedIndex === index
                    ? 'opacity-50 border-primary/50'
                    : dragOverIndex === index
                    ? 'border-primary ring-2 ring-primary/30 bg-primary/5'
                    : 'border-border'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className="mt-2 text-muted-foreground hover:text-foreground shrink-0"
                    title="Drag to reorder"
                  >
                    <GripVertical className="w-4 h-4" />
                  </div>
                  <img
                    src={project.image || '/placeholder.svg'}
                    alt={project.title}
                    className="w-16 h-12 rounded-md object-cover border border-border shrink-0 pointer-events-none"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm">{project.title}</span>
                      {project.isGame && (
                        <Badge variant="secondary" className="text-[10px] gap-1">
                          <Gamepad2 className="w-3 h-3" />
                          Playable Game
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-1">{project.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {(project.tags || []).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 text-[10px] bg-muted text-muted-foreground rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === 0}
                    onClick={() => moveProjectToTop(index)}
                    title="Move to top"
                    aria-label="Move to top"
                  >
                    <ArrowUpToLine className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === 0}
                    onClick={() => moveProject(index, -1)}
                    title="Move up"
                    aria-label="Move up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === content.projects.length - 1}
                    onClick={() => moveProject(index, 1)}
                    aria-label="Move down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => openEditProject(index)} className="gap-1">
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:bg-destructive/10"
                    onClick={() => deleteProject(index)}
                    aria-label="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Add/Edit Project Modal */}
        <Dialog open={!!projectDraft} onOpenChange={(open) => !open && setProjectDraft(null)}>
          <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingProjectIndex === -1 ? 'Add New Project' : `Edit ${projectDraft?.title}`}
              </DialogTitle>
              <DialogDescription>
                Changes publish directly to your live Featured Projects grid.
              </DialogDescription>
            </DialogHeader>

            {projectDraft && (
              <div className="space-y-4 py-2">
                <div className="space-y-1.5">
                  <Label htmlFor="proj-title">Title *</Label>
                  <Input
                    id="proj-title"
                    value={projectDraft.title}
                    onChange={(e) => setProjectDraft({ ...projectDraft, title: e.target.value })}
                    placeholder="e.g. Shalom Medical"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="proj-desc">Description</Label>
                  <Textarea
                    id="proj-desc"
                    rows={3}
                    value={projectDraft.description}
                    onChange={(e) => setProjectDraft({ ...projectDraft, description: e.target.value })}
                    placeholder="Short description of what you built..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proj-image-upload">Project Image</Label>
                  <div className="flex items-center gap-4 p-3 rounded-lg border border-dashed border-border bg-muted/20">
                    <img
                      src={projectDraft.image || '/placeholder.svg'}
                      alt={projectDraft.title || 'Project preview'}
                      className="w-24 h-16 rounded-md object-cover border border-border bg-background shrink-0"
                    />
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <input
                        id="proj-image-upload"
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/gif"
                        className="sr-only"
                        disabled={uploadingImage}
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null
                          handleProjectImageUpload(file)
                          e.target.value = ''
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={uploadingImage}
                        onClick={() => document.getElementById('proj-image-upload')?.click()}
                        className="gap-1.5"
                      >
                        {uploadingImage ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Uploading...
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            Upload Image
                          </>
                        )}
                      </Button>
                      <p className="text-[11px] text-muted-foreground">
                        PNG, JPG, WEBP or GIF (max 8 MB)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="proj-tags">Tags (comma separated)</Label>
                  <Input
                    id="proj-tags"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Web App, SaaS, AI, Healthcare"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="proj-live">Live URL</Label>
                    <Input
                      id="proj-live"
                      value={projectDraft.liveUrl}
                      onChange={(e) => setProjectDraft({ ...projectDraft, liveUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="proj-github">GitHub URL</Label>
                    <Input
                      id="proj-github"
                      value={projectDraft.githubUrl}
                      onChange={(e) => setProjectDraft({ ...projectDraft, githubUrl: e.target.value })}
                      placeholder="https://github.com/..."
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-1">
                  <Checkbox
                    id="proj-is-game"
                    checked={Boolean(projectDraft.isGame)}
                    onCheckedChange={(checked) =>
                      setProjectDraft({ ...projectDraft, isGame: Boolean(checked) })
                    }
                  />
                  <label htmlFor="proj-is-game" className="text-xs font-medium cursor-pointer">
                    Playable Web Game (enable in-site iframe player)
                  </label>
                </div>

                {projectDraft.isGame && (
                  <div className="space-y-1.5">
                    <Label htmlFor="proj-embed">Itch.io Embed URL</Label>
                    <Input
                      id="proj-embed"
                      value={projectDraft.embedUrl || ''}
                      onChange={(e) => setProjectDraft({ ...projectDraft, embedUrl: e.target.value })}
                      placeholder="https://itch.io/embed-upload/..."
                    />
                  </div>
                )}
              </div>
            )}

            <DialogFooter className="gap-2 sm:gap-0">
              <Button variant="outline" onClick={() => setProjectDraft(null)}>
                Cancel
              </Button>
              <Button onClick={commitProjectDraft} disabled={saving} className="gap-1.5">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save &amp; Publish
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  // ==================== HERO & STATS EDITOR ====================
  if (mode === 'hero') {
    const updateRole = (idx: number, val: string) => {
      const roles = [...content.hero.roles]
      roles[idx] = val
      setContent({ ...content, hero: { ...content.hero, roles } })
    }

    const updateStat = (idx: number, field: 'value' | 'label', val: string) => {
      const stats = [...content.hero.stats]
      stats[idx] = { ...stats[idx], [field]: val }
      setContent({ ...content, hero: { ...content.hero, stats } })
    }

    return (
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl">Hero Section &amp; Live Stats</CardTitle>
              <CardDescription>
                Update your headline roles, intro bio, availability status, and the 3 metric counters on the homepage.
              </CardDescription>
            </div>
            <Button
              disabled={saving}
              onClick={() => saveContent(content, 'Hero & stats updated live.')}
              className="gap-1.5"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save &amp; Publish
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label className="text-sm font-semibold">Headline Roles</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {content.hero.roles.map((role, idx) => (
                <Input
                  key={idx}
                  value={role}
                  onChange={(e) => updateRole(idx, e.target.value)}
                  placeholder={`Role ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="hero-prefix">Founder Prefix</Label>
              <Input
                id="hero-prefix"
                value={content.hero.founderPrefix}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, founderPrefix: e.target.value },
                  })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="hero-highlight">Highlighted Brand / Company</Label>
              <Input
                id="hero-highlight"
                value={content.hero.founderHighlight}
                onChange={(e) =>
                  setContent({
                    ...content,
                    hero: { ...content.hero, founderHighlight: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hero-bio">Bio Description</Label>
            <Textarea
              id="hero-bio"
              rows={3}
              value={content.hero.bioText}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, bioText: e.target.value },
                })
              }
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="hero-avail">Availability Callout</Label>
            <Input
              id="hero-avail"
              value={content.hero.availabilityText}
              onChange={(e) =>
                setContent({
                  ...content,
                  hero: { ...content.hero, availabilityText: e.target.value },
                })
              }
              placeholder="Available for hire & freelance work."
            />
          </div>

          <div className="space-y-3 pt-2 border-t border-border">
            <Label className="text-sm font-semibold">Homepage Metric Counters</Label>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {content.hero.stats.map((stat, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-border bg-muted/20 space-y-2">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Stat #{idx + 1} Value</Label>
                    <Input
                      value={stat.value}
                      onChange={(e) => updateStat(idx, 'value', e.target.value)}
                      placeholder="e.g. $800/m"
                      className="font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Label</Label>
                    <Input
                      value={stat.label}
                      onChange={(e) => updateStat(idx, 'label', e.target.value)}
                      placeholder="e.g. Income Stream"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // ==================== SERVICES, DIGITAL STORE & SETTINGS ====================
  const updateService = (idx: number, patch: Partial<ServicePackage>) => {
    const next = [...content.services]
    next[idx] = { ...next[idx], ...patch }
    setContent({ ...content, services: next })
  }

  const updateDigital = (idx: number, patch: Partial<DigitalProductItem>) => {
    const next = [...content.digitalProducts]
    next[idx] = { ...next[idx], ...patch }
    setContent({ ...content, digitalProducts: next })
  }

  return (
    <div className="space-y-6">
      {/* Global Links */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-xl">Global Links &amp; Booking</CardTitle>
              <CardDescription>
                Update your Calendly link, contact email, and phone number used across the site.
              </CardDescription>
            </div>
            <Button
              disabled={saving}
              onClick={() => saveContent(content, 'Services, Digital Store & links updated live.')}
              className="gap-1.5"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save All Changes
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="set-calendly">Calendly Booking URL</Label>
            <Input
              id="set-calendly"
              value={content.settings.calendlyUrl}
              onChange={(e) =>
                setContent({
                  ...content,
                  settings: { ...content.settings, calendlyUrl: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-email">Contact Email</Label>
            <Input
              id="set-email"
              value={content.settings.contactEmail}
              onChange={(e) =>
                setContent({
                  ...content,
                  settings: { ...content.settings, contactEmail: e.target.value },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="set-phone">Phone Number</Label>
            <Input
              id="set-phone"
              value={content.settings.phoneNumber}
              onChange={(e) =>
                setContent({
                  ...content,
                  settings: { ...content.settings, phoneNumber: e.target.value },
                })
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Productized Services */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Productized Service Packages</CardTitle>
          <CardDescription>Edit starting prices, timelines, and descriptions.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {content.services.map((pkg, idx) => (
            <div key={pkg.id || idx} className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="space-y-1">
                <Label className="text-xs">Title</Label>
                <Input
                  value={pkg.title}
                  onChange={(e) => updateService(idx, { title: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Price</Label>
                  <Input
                    value={pkg.price}
                    onChange={(e) => updateService(idx, { price: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Timeline</Label>
                  <Input
                    value={pkg.timeline}
                    onChange={(e) => updateService(idx, { timeline: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Textarea
                  rows={3}
                  value={pkg.description}
                  onChange={(e) => updateService(idx, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Digital Products */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Digital Store &amp; Coaching Products</CardTitle>
              <CardDescription>Sold directly via your cart &amp; Flutterwave checkout.</CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={() =>
                setContent({
                  ...content,
                  digitalProducts: [
                    ...content.digitalProducts,
                    {
                      id: `digital-${Date.now()}`,
                      name: 'New Digital Product',
                      price: '$19.00',
                      image: '/Wiseking brand logo 1_1.jpeg',
                      description: 'Describe what the buyer receives.',
                      badge: 'Template',
                      iconKey: 'code',
                    },
                  ],
                })
              }
            >
              <Plus className="w-3.5 h-3.5" />
              Add Item
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {content.digitalProducts.map((item, idx) => (
            <div key={item.id || idx} className="p-4 rounded-xl border border-border bg-muted/20 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-muted-foreground truncate">{item.id}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10"
                  onClick={() =>
                    setContent({
                      ...content,
                      digitalProducts: content.digitalProducts.filter((_, i) => i !== idx),
                    })
                  }
                  aria-label="Remove product"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Name</Label>
                <Input
                  value={item.name}
                  onChange={(e) => updateDigital(idx, { name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">Price (USD)</Label>
                  <Input
                    value={item.price}
                    onChange={(e) => updateDigital(idx, { price: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Badge</Label>
                  <Input
                    value={item.badge}
                    onChange={(e) => updateDigital(idx, { badge: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Icon</Label>
                  <Select
                    value={item.iconKey}
                    onValueChange={(v) => updateDigital(idx, { iconKey: v as DigitalProductItem['iconKey'] })}
                  >
                    <SelectTrigger className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="code">Code</SelectItem>
                      <SelectItem value="book">Course</SelectItem>
                      <SelectItem value="ai">AI</SelectItem>
                      <SelectItem value="mentor">Mentor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Description</Label>
                <Textarea
                  rows={2}
                  value={item.description}
                  onChange={(e) => updateDigital(idx, { description: e.target.value })}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
