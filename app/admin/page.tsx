'use client'

import { useState, useEffect, useCallback } from 'react'
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { auth, googleProvider } from '@/lib/firebase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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
import { AdminCmsPanel } from '@/components/admin-cms-panel'
import {
  ShieldCheck,
  LogOut,
  RefreshCw,
  Package,
  Truck,
  DollarSign,
  Clock,
  ExternalLink,
  Search,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Edit3,
  ArrowLeft,
  FolderKanban,
  Sparkles,
  Store,
} from 'lucide-react'

type OrderStatus = 'ordered' | 'production' | 'shipped' | 'delivered' | 'canceled'

interface AdminOrder {
  id: string
  reference: string
  status: OrderStatus
  total: number
  hasPhysicalItems: boolean
  hasDigitalItems: boolean
  customer: {
    name: string
    email: string
    phone: string
    address: string
    city: string
    state: string
    zip: string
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
  shipments: {
    carrier: string
    trackingNumber: string
    trackingUrl?: string
    shippedAt?: string
    deliveredAt?: string | null
  }[]
  createdAt: string | null
}

interface AdminStats {
  totalOrders: number
  totalRevenue: number
  pendingOrders: number
  shippedOrders: number
  deliveredOrders: number
}

interface VerifiedAdmin {
  uid: string
  email: string
  name?: string
  picture?: string
}

function statusBadgeVariant(status: OrderStatus): 'default' | 'secondary' | 'destructive' | 'outline' {
  switch (status) {
    case 'delivered':
      return 'default'
    case 'shipped':
      return 'secondary'
    case 'canceled':
      return 'destructive'
    default:
      return 'outline'
  }
}

export default function AdminPage() {
  const { toast } = useToast()

  const [authLoading, setAuthLoading] = useState(true)
  const [signingIn, setSigningIn] = useState(false)
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null)
  const [admin, setAdmin] = useState<VerifiedAdmin | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)

  const [orders, setOrders] = useState<AdminOrder[]>([])
  const [stats, setStats] = useState<AdminStats>({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    shippedOrders: 0,
    deliveredOrders: 0,
  })
  const [loadingOrders, setLoadingOrders] = useState(false)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [activeTab, setActiveTab] = useState<'orders' | 'projects' | 'hero' | 'services'>('orders')

  // Order Edit Modal state
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [editStatus, setEditStatus] = useState<OrderStatus>('ordered')
  const [carrier, setCarrier] = useState('')
  const [trackingNumber, setTrackingNumber] = useState('')
  const [trackingUrl, setTrackingUrl] = useState('')
  const [notifyCustomer, setNotifyCustomer] = useState(true)
  const [savingOrder, setSavingOrder] = useState(false)

  const getIdToken = useCallback(async (user: User | null) => {
    const active = user || auth?.currentUser || null
    if (!active) return null
    return active.getIdToken(true)
  }, [])

  const fetchOrders = useCallback(
    async (user?: User | null) => {
      setLoadingOrders(true)
      try {
        const token = await getIdToken(user || firebaseUser)
        if (!token) return

        const res = await fetch('/api/admin/orders', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        })
        const data = await res.json()
        if (!res.ok || !data.ok) {
          throw new Error(data.error || 'Failed to load orders')
        }
        setOrders(data.orders || [])
        setStats(
          data.stats || {
            totalOrders: 0,
            totalRevenue: 0,
            pendingOrders: 0,
            shippedOrders: 0,
            deliveredOrders: 0,
          }
        )
      } catch (err: any) {
        toast({
          title: 'Could not load orders',
          description: err?.message || 'Please try again.',
          variant: 'destructive',
        })
      } finally {
        setLoadingOrders(false)
      }
    },
    [firebaseUser, getIdToken, toast]
  )

  const verifyWithBackend = useCallback(
    async (user: User) => {
      setAuthError(null)
      try {
        const token = await user.getIdToken(true)
        const res = await fetch('/api/admin/me', {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        })
        const data = await res.json()

        if (!res.ok || !data.ok) {
          setAdmin(null)
          setAuthError(data.error || 'Access denied. This account is not an authorized admin.')
          if (auth) await signOut(auth)
          setFirebaseUser(null)
          return false
        }

        setAdmin(data.admin)
        setFirebaseUser(user)
        await fetchOrders(user)
        return true
      } catch (err: any) {
        setAdmin(null)
        setAuthError(err?.message || 'Failed to verify admin credentials.')
        return false
      }
    },
    [fetchOrders]
  )

  useEffect(() => {
    if (!auth) {
      setAuthLoading(false)
      return
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await verifyWithBackend(user)
      } else {
        setFirebaseUser(null)
        setAdmin(null)
      }
      setAuthLoading(false)
    })
    return () => unsubscribe()
  }, [verifyWithBackend])

  const handleGoogleSignIn = async () => {
    if (!auth) {
      setAuthError(
        'Firebase client Auth is not configured. Set NEXT_PUBLIC_FIREBASE_API_KEY in your Vercel environment variables and redeploy.'
      )
      return
    }
    setSigningIn(true)
    setAuthError(null)
    try {
      const credential = await signInWithPopup(auth, googleProvider)
      await verifyWithBackend(credential.user)
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user') {
        setAuthError(null)
      } else if (err?.code === 'auth/operation-not-allowed') {
        setAuthError(
          'Google Sign-In is not enabled yet in Firebase Console. Enable Google under Authentication → Sign-in method.'
        )
      } else {
        setAuthError(err?.message || 'Google sign-in failed. Please try again.')
      }
    } finally {
      setSigningIn(false)
    }
  }

  const handleSignOut = async () => {
    if (auth) await signOut(auth)
    setAdmin(null)
    setFirebaseUser(null)
    setOrders([])
  }

  const openOrderModal = (order: AdminOrder) => {
    setSelectedOrder(order)
    setEditStatus(order.status)
    const latest = order.shipments[order.shipments.length - 1]
    setCarrier(latest?.carrier || '')
    setTrackingNumber(latest?.trackingNumber || '')
    setTrackingUrl(latest?.trackingUrl || '')
    setNotifyCustomer(true)
  }

  const handleSaveOrder = async () => {
    if (!selectedOrder) return
    setSavingOrder(true)
    try {
      const token = await getIdToken(firebaseUser)
      if (!token) throw new Error('Session expired. Please sign in again.')

      const payload: any = {
        reference: selectedOrder.reference,
        status: editStatus,
        notifyCustomer,
      }

      if (trackingNumber.trim()) {
        payload.shipment = {
          carrier: carrier.trim() || 'Carrier',
          trackingNumber: trackingNumber.trim(),
          trackingUrl: trackingUrl.trim() || undefined,
        }
      }

      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Failed to update order')
      }

      toast({
        title: 'Order updated',
        description: data.emailSent
          ? `Order saved and shipping email sent to ${selectedOrder.customer.email}.`
          : `Order ${selectedOrder.reference} status updated to ${data.status}.`,
      })
      setSelectedOrder(null)
      await fetchOrders(firebaseUser)
    } catch (err: any) {
      toast({
        title: 'Update failed',
        description: err?.message || 'Could not update order.',
        variant: 'destructive',
      })
    } finally {
      setSavingOrder(false)
    }
  }

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter
    const q = searchQuery.trim().toLowerCase()
    const matchesQuery =
      !q ||
      order.reference.toLowerCase().includes(q) ||
      order.customer.name.toLowerCase().includes(q) ||
      order.customer.email.toLowerCase().includes(q)
    return matchesStatus && matchesQuery
  })

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>Verifying session...</span>
        </div>
      </div>
    )
  }

  // Google-only Sign-In Screen
  if (!admin) {
    return (
      <div className="min-h-screen bg-muted/20 flex items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md shadow-sm border-border/80">
          <CardHeader className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-1">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold">Wiseking Admin</CardTitle>
            <CardDescription className="text-sm">
              Sign in with your authorized Google account to manage orders, tracking, and store operations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {authError && (
              <div className="p-3 rounded-lg bg-destructive/10 text-destructive text-xs sm:text-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={signingIn}
              onClick={handleGoogleSignIn}
              className="w-full h-11 font-medium gap-3 bg-background hover:bg-muted/50"
            >
              {signingIn ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
              )}
              <span>{signingIn ? 'Signing in...' : 'Continue with Google'}</span>
            </Button>

            <div className="pt-2 text-center">
              <a
                href="/"
                className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to website
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Authenticated Admin Dashboard
  return (
    <div className="min-h-screen bg-muted/20">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base leading-tight truncate">Wiseking Admin</h1>
              <p className="text-xs text-muted-foreground truncate">{admin.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex gap-1.5">
              <a href="/" target="_blank" rel="noopener noreferrer">
                View Site
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={loadingOrders}
              onClick={() => fetchOrders(firebaseUser)}
              className="gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingOrders ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>
            <Button variant="outline" size="sm" onClick={handleSignOut} className="gap-1.5">
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl space-y-6">
        {/* Admin Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-border pb-4">
          <Button
            variant={activeTab === 'orders' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('orders')}
            className="gap-1.5"
          >
            <Package className="w-4 h-4" />
            Orders &amp; Shipping
          </Button>
          <Button
            variant={activeTab === 'projects' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('projects')}
            className="gap-1.5"
          >
            <FolderKanban className="w-4 h-4" />
            Projects
          </Button>
          <Button
            variant={activeTab === 'hero' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('hero')}
            className="gap-1.5"
          >
            <Sparkles className="w-4 h-4" />
            Hero &amp; Stats
          </Button>
          <Button
            variant={activeTab === 'services' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveTab('services')}
            className="gap-1.5"
          >
            <Store className="w-4 h-4" />
            Services &amp; Store
          </Button>
        </div>

        {activeTab !== 'orders' ? (
          <AdminCmsPanel
            mode={activeTab}
            getToken={() => getIdToken(firebaseUser)}
          />
        ) : (
          <>
            {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium">Total Revenue</div>
                <div className="text-2xl font-bold mt-1">${stats.totalRevenue.toFixed(2)}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium">Total Orders</div>
                <div className="text-2xl font-bold mt-1">{stats.totalOrders}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Package className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium">Pending / In Prod</div>
                <div className="text-2xl font-bold mt-1">{stats.pendingOrders}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Clock className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <div className="text-xs text-muted-foreground font-medium">Shipped / Delivered</div>
                <div className="text-2xl font-bold mt-1">{stats.shippedOrders + stats.deliveredOrders}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Management */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl">Orders &amp; Shipping</CardTitle>
                <CardDescription>
                  Manage customer orders, update status, and send carrier tracking emails.
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search ref, name, email..."
                    className="pl-9 w-full sm:w-64 h-9 text-sm"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-40 h-9 text-sm">
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="ordered">Ordered</SelectItem>
                    <SelectItem value="production">In Production</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {loadingOrders && orders.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground flex items-center justify-center gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                Loading orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground text-sm">
                No orders match your filter.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const latestShipment = order.shipments[order.shipments.length - 1]
                  return (
                    <div
                      key={order.id}
                      className="p-4 rounded-xl border border-border bg-background flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-primary/40 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-semibold text-sm">{order.reference}</span>
                          <Badge variant={statusBadgeVariant(order.status)} className="capitalize text-[11px]">
                            {order.status === 'production' ? 'In Production' : order.status}
                          </Badge>
                          {order.hasDigitalItems && (
                            <Badge variant="outline" className="text-[11px]">Digital</Badge>
                          )}
                        </div>
                        <div className="text-sm font-medium">
                          {order.customer.name}{' '}
                          <span className="text-muted-foreground font-normal">({order.customer.email})</span>
                        </div>
                        <div className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-1">
                          <span>
                            {order.items.reduce((s, i) => s + (Number(i.quantity) || 1), 0)} item(s)
                          </span>
                          <span className="font-semibold text-foreground">${order.total.toFixed(2)}</span>
                          {order.createdAt && (
                            <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                          )}
                          {latestShipment && (
                            <span className="font-mono text-primary">
                              {latestShipment.carrier}: {latestShipment.trackingNumber}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button variant="outline" size="sm" asChild className="gap-1.5">
                          <a
                            href={`/track?ref=${encodeURIComponent(order.reference)}&email=${encodeURIComponent(order.customer.email)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Track View
                          </a>
                        </Button>
                        <Button size="sm" onClick={() => openOrderModal(order)} className="gap-1.5">
                          <Edit3 className="w-3.5 h-3.5" />
                          Manage
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
          </>
        )}
      </main>

      {/* Manage Order Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-mono">{selectedOrder?.reference}</DialogTitle>
            <DialogDescription>
              Update order status or add carrier tracking details.
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4 py-2">
              <div className="p-3 rounded-lg bg-muted/40 text-xs space-y-1">
                <div className="font-semibold text-sm">{selectedOrder.customer.name}</div>
                <div className="text-muted-foreground">{selectedOrder.customer.email}</div>
                {selectedOrder.customer.phone && (
                  <div className="text-muted-foreground">{selectedOrder.customer.phone}</div>
                )}
                {(selectedOrder.customer.address || selectedOrder.customer.city) && (
                  <div className="text-muted-foreground pt-1">
                    {[
                      selectedOrder.customer.address,
                      selectedOrder.customer.city,
                      selectedOrder.customer.state,
                      selectedOrder.customer.zip,
                      selectedOrder.customer.country,
                    ]
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Order Status</Label>
                <Select value={editStatus} onValueChange={(v) => setEditStatus(v as OrderStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ordered">Order Confirmed</SelectItem>
                    <SelectItem value="production">In Production</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="canceled">Canceled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="admin-carrier">Carrier</Label>
                  <Input
                    id="admin-carrier"
                    value={carrier}
                    onChange={(e) => setCarrier(e.target.value)}
                    placeholder="e.g. DHL Express"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="admin-tracking">Tracking Number</Label>
                  <Input
                    id="admin-tracking"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    placeholder="Tracking #"
                    className="font-mono text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-tracking-url">Tracking URL (optional)</Label>
                <Input
                  id="admin-tracking-url"
                  value={trackingUrl}
                  onChange={(e) => setTrackingUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>

              <div className="flex items-center space-x-2 pt-1">
                <Checkbox
                  id="notify-customer"
                  checked={notifyCustomer}
                  onCheckedChange={(checked) => setNotifyCustomer(Boolean(checked))}
                />
                <label htmlFor="notify-customer" className="text-xs text-muted-foreground cursor-pointer select-none">
                  Email customer tracking update via Resend (when status is Shipped/Delivered)
                </label>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setSelectedOrder(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveOrder} disabled={savingOrder} className="gap-1.5">
              {savingOrder ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Save Changes
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
