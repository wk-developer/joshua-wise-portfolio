'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import {
  CheckCircle2,
  Package,
  Truck,
  Home,
  Search,
  RefreshCw,
  Copy,
  ExternalLink,
  AlertCircle,
  Loader2,
  Calendar,
  ArrowLeft,
} from 'lucide-react'

type TrackingStage = 'ordered' | 'production' | 'shipped' | 'delivered' | 'canceled'

interface TrackedShipment {
  carrier: string
  trackingNumber: string
  trackingUrl?: string
  shippedAt?: string
  deliveredAt?: string | null
}

interface TrackedOrder {
  reference: string
  stage: TrackingStage
  hasPhysicalItems: boolean
  hasDigitalItems: boolean
  createdAt: string | null
  total: number
  customer: {
    name: string
    city: string
    state: string
    country: string
  }
  items: {
    id: string | number
    name: string
    price: string
    image?: string
    quantity: number
    source?: string
  }[]
  shipments: TrackedShipment[]
  checkedAt: string
}

const STEPS: { key: Exclude<TrackingStage, 'canceled'>; label: string; desc: string; icon: any }[] = [
  {
    key: 'ordered',
    label: 'Order Confirmed',
    desc: 'Payment verified & queued',
    icon: CheckCircle2,
  },
  {
    key: 'production',
    label: 'In Production',
    desc: 'Printing & quality check',
    icon: Package,
  },
  {
    key: 'shipped',
    label: 'Shipped',
    desc: 'In transit with courier',
    icon: Truck,
  },
  {
    key: 'delivered',
    label: 'Delivered',
    desc: 'Arrived at destination',
    icon: Home,
  },
]

function stepIndex(stage: TrackingStage): number {
  switch (stage) {
    case 'ordered':
      return 0
    case 'production':
      return 1
    case 'shipped':
      return 2
    case 'delivered':
      return 3
    case 'canceled':
      return -1
  }
}

function TrackOrderContent() {
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const initialRef = searchParams.get('ref') || searchParams.get('reference') || ''
  const initialEmail = searchParams.get('email') || ''
  const isJustCompleted = searchParams.get('success') === 'true'

  const [refInput, setRefInput] = useState(initialRef)
  const [emailInput, setEmailInput] = useState(initialEmail)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [order, setOrder] = useState<TrackedOrder | null>(null)

  const fetchTracking = useCallback(async (refToLookup: string, emailToLookup: string) => {
    const cleanRef = refToLookup.trim()
    const cleanEmail = emailToLookup.trim()
    if (!cleanRef || !cleanEmail) {
      setError('Please enter both your Order Reference and Email Address.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/orders/track?ref=${encodeURIComponent(cleanRef)}&email=${encodeURIComponent(cleanEmail)}`,
        { cache: 'no-store' }
      )
      const data = await res.json()

      if (!res.ok || !data.success) {
        setOrder(null)
        setError(data.error || 'Could not find an order with those details.')
      } else {
        setOrder(data.order)
      }
    } catch {
      setError('Unable to reach the tracking service. Please check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (initialRef && initialEmail) {
      fetchTracking(initialRef, initialEmail)
    }
  }, [initialRef, initialEmail, fetchTracking])

  const copyText = (value: string, label: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value)
      toast({
        title: `${label} copied`,
        description: value,
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    fetchTracking(refInput, emailInput)
  }

  const currentStep = order ? stepIndex(order.stage) : -1

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto px-4 pt-28 pb-20 max-w-3xl">
        <div className="mb-6">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>
        </div>

        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-bold mb-3">Order &amp; Shipping Tracker</h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto">
            Enter your Order Reference and Email Address to check live production status and carrier tracking updates.
          </p>
        </div>

        {isJustCompleted && initialRef && (
          <Card className="mb-6 border-primary/30 bg-muted/30">
            <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-semibold text-foreground">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Thank you! Your order has been placed.</span>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Save your Order Reference <span className="font-mono font-semibold text-foreground">{initialRef}</span> to track shipping anytime. A confirmation email has also been sent to your inbox.
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 gap-1.5"
                onClick={() => copyText(initialRef, 'Order Reference')}
              >
                <Copy className="w-3.5 h-3.5" />
                Copy ID
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Lookup Form */}
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
              <div className="sm:col-span-5">
                <Label htmlFor="order-ref">Order Reference</Label>
                <Input
                  id="order-ref"
                  value={refInput}
                  onChange={(e) => setRefInput(e.target.value)}
                  placeholder="e.g. flw-m9abc-123456"
                  className="mt-1.5 font-mono text-sm"
                  required
                />
              </div>
              <div className="sm:col-span-5">
                <Label htmlFor="order-email">Email Address</Label>
                <Input
                  id="order-email"
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 text-sm"
                  required
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" disabled={loading} className="w-full gap-1.5">
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      Track
                    </>
                  )}
                </Button>
              </div>
            </form>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Live Tracking Result */}
        {order && (
          <div className="space-y-6">
            {/* Progress Stepper Card */}
            <Card className="shadow-sm">
              <CardHeader className="pb-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <CardTitle className="text-lg font-mono">{order.reference}</CardTitle>
                      <Badge variant={order.stage === 'canceled' ? 'destructive' : 'secondary'} className="capitalize">
                        {order.stage === 'production' ? 'In Production' : order.stage}
                      </Badge>
                    </div>
                    <CardDescription className="mt-1 text-xs">
                      {order.createdAt
                        ? `Placed on ${new Date(order.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}`
                        : 'Order Confirmed'}
                      {order.customer.city || order.customer.country
                        ? ` • Destination: ${[order.customer.city, order.customer.state, order.customer.country]
                            .filter(Boolean)
                            .join(', ')}`
                        : ''}
                    </CardDescription>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    disabled={loading}
                    onClick={() => fetchTracking(refInput || order.reference, emailInput)}
                    className="gap-1.5 self-start sm:self-auto"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    Refresh Status
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-2">
                {order.stage === 'canceled' ? (
                  <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5 text-sm text-destructive">
                    This order was canceled. If you have questions about a refund or replacement, please contact support.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
                    {STEPS.map((step, idx) => {
                      const Icon = step.icon
                      const isDone = idx <= currentStep
                      const isCurrent = idx === currentStep
                      return (
                        <div
                          key={step.key}
                          className={`p-3.5 rounded-xl border transition-colors ${
                            isCurrent
                              ? 'border-primary bg-primary/5'
                              : isDone
                              ? 'border-border bg-muted/30'
                              : 'border-border/50 opacity-50'
                          }`}
                        >
                          <div className="flex items-center gap-2 mb-1.5">
                            <div
                              className={`w-7 h-7 rounded-full flex items-center justify-center ${
                                isDone
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted text-muted-foreground'
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-xs font-semibold">{step.label}</span>
                          </div>
                          <p className="text-[11px] text-muted-foreground leading-snug">{step.desc}</p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Carrier Tracking Packages Card */}
            {order.hasPhysicalItems && (
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Truck className="w-4 h-4 text-primary" />
                    Carrier Tracking Details
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {order.shipments.length > 0 ? (
                    <div className="space-y-3">
                      {order.shipments.map((sh) => (
                        <div
                          key={sh.trackingNumber}
                          className="p-4 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                              {(sh.carrier || 'Carrier').toUpperCase()}
                            </div>
                            <div className="font-mono text-sm font-semibold flex items-center gap-2">
                              <span>{sh.trackingNumber}</span>
                              <button
                                type="button"
                                onClick={() => copyText(sh.trackingNumber, 'Tracking number')}
                                className="text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Copy tracking number"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {sh.deliveredAt && (
                              <div className="text-xs text-emerald-600 font-medium">
                                Delivered on {new Date(sh.deliveredAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>

                          {sh.trackingUrl && (
                            <Button size="sm" className="gap-1.5 shrink-0" asChild>
                              <a href={sh.trackingUrl} target="_blank" rel="noopener noreferrer">
                                Track with Carrier
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-muted/30 border border-border/60 text-sm text-muted-foreground">
                      Your custom items are currently being prepared and printed. As soon as your package is handed to the courier, your tracking number and carrier link will appear here and be sent to your email automatically.
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Digital / Mentorship Access Card */}
            {order.hasDigitalItems && (
              <Card className="shadow-sm border-primary/20">
                <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-sm">Digital Items &amp; 1-on-1 Coaching</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Check your email for access details. If your order includes mentorship, schedule your session on Calendly.
                    </p>
                  </div>
                  <Button size="sm" variant="outline" className="gap-1.5 shrink-0" asChild>
                    <a href="https://calendly.com/mrwiseking/30min" target="_blank" rel="noopener noreferrer">
                      <Calendar className="w-3.5 h-3.5" />
                      Book on Calendly
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Order Items Card */}
            <Card className="shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Items in This Order</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="divide-y divide-border">
                  {order.items.map((item, i) => (
                    <div key={`${item.id}-${i}`} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-12 h-12 rounded-md object-cover border border-border shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-sm font-medium truncate">{item.name}</div>
                          <div className="text-xs text-muted-foreground">Qty: {item.quantity}</div>
                        </div>
                      </div>
                      <div className="text-sm font-semibold shrink-0">{item.price}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-border flex items-center justify-between text-sm font-bold">
                  <span>Total Paid</span>
                  <span>${Number(order.total || 0).toFixed(2)} USD</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-background flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <TrackOrderContent />
    </Suspense>
  )
}
