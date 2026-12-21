'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useCart } from '@/components/cart-context'
import { useToast } from '@/hooks/use-toast'
import type { MerchandiseItem } from '@/lib/merchandise'
import {
  DEFAULT_SITE_CONTENT,
  type DigitalProductItem,
  type ServicePackage,
} from '@/lib/site-content'
import {
  Calendar,
  Code2,
  Cpu,
  Gamepad2,
  FileCode2,
  BookOpen,
  Sparkles,
  Users,
  ExternalLink,
  ShoppingBag,
  ArrowRight,
  Wrench,
} from 'lucide-react'

const CALENDLY_URL = 'https://calendly.com/mrwiseking/30min'

const SERVICE_PACKAGES = [
  {
    title: 'MVP Web App & Admin Systems',
    price: 'From $500',
    timeline: '2–4 weeks',
    description:
      'Full-stack Next.js & Firebase web apps, patient/client portals, and business dashboards built like Shalom Medical and Questohive.',
    highlights: ['Auth & Role-Based Admin', 'Database & Analytics', 'Payment Integration'],
    icon: Code2,
  },
  {
    title: 'AI & Automation Integration',
    price: 'From $350',
    timeline: '1–2 weeks',
    description:
      'Custom AI assistants, voice/speech workflows, and smart coaching features inspired by DailyEdge AI to automate your business.',
    highlights: ['Custom AI Workflows', 'API & Prompt Setup', 'Web / Mobile Ready'],
    icon: Cpu,
  },
  {
    title: 'Mobile & Web Game Dev',
    price: 'From $300',
    timeline: '1–3 weeks',
    description:
      'Engaging 2D mobile, Android, or browser-playable promotional games built for brands, creators, and indie launches.',
    highlights: ['Android & HTML5 Web', 'AdMob / Monetization', 'Play Store / Itch Ready'],
    icon: Gamepad2,
  },
]

const DIGITAL_PRODUCTS: (MerchandiseItem & { badge: string; iconKey: 'code' | 'book' | 'ai' | 'mentor' })[] = [
  {
    id: 'digital-hospital-admin-starter',
    name: 'Clinic & Admin Dashboard Starter',
    price: '$49.00',
    image: '/shalommedical.png',
    description:
      'Production-ready Next.js + Firebase admin architecture with patient/client records, admissions, billing, and analytics.',
    source: 'digital',
    badge: 'Template',
    iconKey: 'code',
  },
  {
    id: 'digital-smartphone-gamedev-pack',
    name: 'Smartphone Game Dev Bootcamp & Templates',
    price: '$29.00',
    image: '/space gem.jpg',
    description:
      'Direct access to my mobile game-dev lessons plus reusable GDevelop project templates so you can build and publish fast.',
    source: 'digital',
    badge: 'Course + Files',
    iconKey: 'book',
  },
  {
    id: 'digital-ai-saas-blueprint',
    name: 'AI SaaS & Coaching App Blueprint',
    price: '$39.00',
    image: '/dailyedge.png',
    description:
      'Complete architecture guide, Firebase setup, AI prompt templates, and launch checklist used to ship DailyEdge AI.',
    source: 'digital',
    badge: 'Blueprint',
    iconKey: 'ai',
  },
  {
    id: 'digital-1on1-mentorship',
    name: '1-on-1 Mentorship & Code Review (60 Min)',
    price: '$25.00',
    image: '/Wiseking brand logo 1_1.jpeg',
    description:
      'Live debugging, architecture review, or career & freelancing roadmap. Complete payment then lock in your time on Calendly.',
    source: 'digital',
    badge: 'Coaching',
    iconKey: 'mentor',
  },
]

const RECOMMENDED_TOOLS = [
  {
    name: 'Printify',
    role: 'Print-on-Demand Merch',
    href: 'https://printify.com/',
  },
  {
    name: 'Flutterwave',
    role: 'Global & NGN Payments',
    href: 'https://flutterwave.com/',
  },
  {
    name: 'Vercel',
    role: 'Next.js Cloud Hosting',
    href: 'https://vercel.com/',
  },
  {
    name: 'Firebase',
    role: 'Auth & Realtime DB',
    href: 'https://firebase.google.com/',
  },
  {
    name: 'Udemy Course',
    role: 'Smartphone Game Dev',
    href: 'https://www.udemy.com/course/learn-how-to-make-games-with-your-smartphone/',
  },
]

function DigitalIcon({ iconKey }: { iconKey: 'code' | 'book' | 'ai' | 'mentor' }) {
  switch (iconKey) {
    case 'code':
      return <FileCode2 className="w-4 h-4 text-primary" />
    case 'book':
      return <BookOpen className="w-4 h-4 text-primary" />
    case 'ai':
      return <Sparkles className="w-4 h-4 text-primary" />
    case 'mentor':
      return <Users className="w-4 h-4 text-primary" />
  }
}

function ServiceIcon({ iconKey }: { iconKey: 'code' | 'cpu' | 'gamepad' }) {
  switch (iconKey) {
    case 'cpu':
      return <Cpu className="w-5 h-5" />
    case 'gamepad':
      return <Gamepad2 className="w-5 h-5" />
    default:
      return <Code2 className="w-5 h-5" />
  }
}

interface ServicesStoreSectionProps {
  initialServices?: ServicePackage[]
  initialDigitalProducts?: DigitalProductItem[]
  calendlyUrl?: string
}

export function ServicesStoreSection({
  initialServices,
  initialDigitalProducts,
  calendlyUrl,
}: ServicesStoreSectionProps) {
  const [activeTab, setActiveTab] = useState<'services' | 'digital'>('services')
  const { addToCart, currency, setCurrency, exchangeRate } = useCart()
  const { toast } = useToast()

  const activeCalendly = calendlyUrl || DEFAULT_SITE_CONTENT.settings.calendlyUrl
  const activeServices = initialServices ?? DEFAULT_SITE_CONTENT.services
  const activeDigitalProducts = initialDigitalProducts ?? DEFAULT_SITE_CONTENT.digitalProducts

  const formatPrice = (usdPrice: string) => {
    const numeric = parseFloat(usdPrice.replace('$', '')) || 0
    return currency === 'USD'
      ? `$${numeric.toFixed(2)}`
      : `₦${(numeric * exchangeRate).toLocaleString()}`
  }

  return (
    <section id="services" className="py-20 bg-muted/20 border-t border-border/50">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Section Header + Calendly Banner */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <Badge variant="outline" className="mb-4 px-3 py-1 text-xs font-medium">
            Services, Digital Products &amp; Coaching
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">
            Work Together or <span className="text-primary">Grab Ready-Made Tools</span>
          </h2>
          <p className="text-base md:text-lg text-muted-foreground mb-8 text-pretty">
            Book a 30-minute call to scope your custom build, pick a fixed-price package, or download templates and courses directly.
          </p>

          {/* Primary Tab Switcher + Calendly CTA */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant={activeTab === 'services' ? 'default' : 'outline'}
              onClick={() => setActiveTab('services')}
              className="rounded-full px-6"
            >
              Productized Services
            </Button>
            <Button
              variant={activeTab === 'digital' ? 'default' : 'outline'}
              onClick={() => setActiveTab('digital')}
              className="rounded-full px-6"
            >
              Digital Store &amp; Coaching
            </Button>
            <Button variant="outline" className="rounded-full px-6 border-primary/40 hover:bg-primary/5 gap-2" asChild>
              <a href={activeCalendly} target="_blank" rel="noopener noreferrer">
                <Calendar className="w-4 h-4 text-primary" />
                Book 30-Min Call
              </a>
            </Button>
          </div>
        </div>

        {/* Tab 1: Productized Services */}
        {activeTab === 'services' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {activeServices.map((pkg) => {
                return (
                  <Card key={pkg.id || pkg.title} className="flex flex-col h-full border-border/80 shadow-sm hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                          <ServiceIcon iconKey={pkg.iconKey} />
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {pkg.timeline}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl">{pkg.title}</CardTitle>
                      <div className="text-2xl font-bold text-primary pt-1">{pkg.price}</div>
                      <CardDescription className="pt-2 text-sm leading-relaxed">
                        {pkg.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-between pt-0">
                      <ul className="space-y-2 mb-6 text-sm text-muted-foreground">
                        {pkg.highlights.map((point) => (
                          <li key={point} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                            {point}
                          </li>
                        ))}
                      </ul>
                      <div className="flex gap-2 mt-auto">
                        <Button className="flex-1 gap-1.5" asChild>
                          <a href={activeCalendly} target="_blank" rel="noopener noreferrer">
                            <Calendar className="w-4 h-4" />
                            Book Call
                          </a>
                        </Button>
                        <Button variant="outline" className="gap-1" asChild>
                          <a href="#hire">
                            Inquire
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Direct Calendly Highlight Bar */}
            <Card className="border-primary/20 bg-background">
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-center sm:text-left">
                  <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Need a custom system like Shalom Medical or DailyEdge AI?</h3>
                    <p className="text-sm text-muted-foreground">
                      Pick a 30-minute slot on Calendly to discuss scope, licensing, or a custom build.
                    </p>
                  </div>
                </div>
                <Button size="lg" className="shrink-0 gap-2" asChild>
                  <a href={activeCalendly} target="_blank" rel="noopener noreferrer">
                    Schedule 30-Min Call
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab 2: Digital Products & Direct Coaching */}
        {activeTab === 'digital' && (
          <div className="space-y-6">
            <div className="flex justify-center gap-2">
              <Button
                variant={currency === 'USD' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrency('USD')}
              >
                USD ($)
              </Button>
              <Button
                variant={currency === 'NGN' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurrency('NGN')}
              >
                NGN (₦)
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {activeDigitalProducts.map((product) => (
                <Card key={product.id} className="flex flex-col h-full border-border/80 shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-8 h-8 rounded-md bg-primary/10 flex items-center justify-center">
                        <DigitalIcon iconKey={product.iconKey} />
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {product.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-base leading-snug">{product.name}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col justify-between pt-0">
                    <p className="text-xs sm:text-sm text-muted-foreground mb-5 leading-relaxed">
                      {product.description}
                    </p>
                    <div className="mt-auto space-y-3">
                      <div className="text-xl font-bold text-primary">
                        {formatPrice(product.price)}
                      </div>
                      <Button
                        className="w-full gap-2"
                        size="sm"
                        onClick={() => {
                          addToCart({
                            ...product,
                            source: 'digital',
                          })
                          toast({
                            title: 'Added to cart',
                            description: `${product.name} is ready in your cart for checkout.`,
                          })
                        }}
                      >
                        <ShoppingBag className="w-4 h-4" />
                        Add to Cart
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Recommended Stack / Resources Strip */}
        <div className="mt-14 pt-10 border-t border-border/60">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <Wrench className="w-4 h-4 text-primary" />
              <span>Tools &amp; Platforms I Build With</span>
            </div>
            <span className="text-xs text-muted-foreground">
              Trusted stack powering these apps, stores, and games
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {RECOMMENDED_TOOLS.map((tool) => (
              <a
                key={tool.name}
                href={tool.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-lg border border-border/70 bg-background hover:border-primary/50 hover:bg-muted/30 transition-colors group"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate group-hover:text-primary transition-colors">
                    {tool.name}
                  </div>
                  <div className="text-xs text-muted-foreground truncate">{tool.role}</div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-muted-foreground shrink-0 ml-2 group-hover:text-primary" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
