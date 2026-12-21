'use client'

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import { useCart } from "@/components/cart-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { useToast } from "@/hooks/use-toast"
import { CreditCard, Lock, ShieldCheck, Loader2 } from "lucide-react"

export default function PaymentPage() {
  const { cart, loading, currency, exchangeRate, removeFromCart, getTotal, getTotalInNGN, clearCart } = useCart()
  const { toast } = useToast()
  const searchParams = useSearchParams()

  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'NG'
  })

  const [cardInfo, setCardInfo] = useState({
    cardholderName: '',
    number: '',
    expiry: '',
    cvv: ''
  })
  const [sameAsCustomerName, setSameAsCustomerName] = useState(true)

  const [isProcessing, setIsProcessing] = useState(false)
  const [activeModal, setActiveModal] = useState<'pin' | 'otp' | null>(null)
  const [modalInput, setModalInput] = useState('')
  const [activeCharge, setActiveCharge] = useState<{ chargeId: string; reference: string } | null>(null)
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false)

  const total = getTotal()

  // Handle return from 3D Secure redirect
  useEffect(() => {
    const ref = searchParams.get('reference')
    const chargeId = searchParams.get('charge_id') || searchParams.get('chargeId')

    if (ref || chargeId) {
      verifyRedirectPayment(ref || '', chargeId || '')
    }
  }, [searchParams])

  const verifyRedirectPayment = async (ref: string, chargeId: string) => {
    setIsProcessing(true)
    try {
      const query = chargeId ? `chargeId=${chargeId}&reference=${ref}` : `reference=${ref}`
      const verifyRes = await fetch(`/api/flutterwave/verify?${query}`)
      const verifyData = await verifyRes.json()

      if (verifyData.success) {
        // Complete the order
        await completeOrder(ref || chargeId)
      } else {
        toast({
          title: "Payment Not Completed",
          description: verifyData.error || "The bank did not authorize this payment.",
          variant: "destructive"
        })
        setIsProcessing(false)
      }
    } catch (err: any) {
      toast({
        title: "Verification Error",
        description: err?.message || "Failed to verify transaction.",
        variant: "destructive"
      })
      setIsProcessing(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setCustomerInfo(prev => ({ ...prev, [name]: value }))
    if (name === 'name' && sameAsCustomerName) {
      setCardInfo(prev => ({ ...prev, cardholderName: value }))
    }
  }

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 19)
    const formatted = val.replace(/(\d{4})/g, '$1 ').trim()
    setCardInfo(prev => ({ ...prev, number: formatted }))
  }

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 4)
    if (val.length >= 3) {
      setCardInfo(prev => ({ ...prev, expiry: `${val.slice(0, 2)}/${val.slice(2)}` }))
    } else {
      setCardInfo(prev => ({ ...prev, expiry: val }))
    }
  }

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 4)
    setCardInfo(prev => ({ ...prev, cvv: val }))
  }

  const initializePayment = async () => {
    // Validate required fields
    if (!customerInfo.name || !customerInfo.email || !customerInfo.phone) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name, email address, and phone number.",
        variant: "destructive"
      })
      return
    }

    const effectiveCardName = (sameAsCustomerName ? customerInfo.name : cardInfo.cardholderName).trim()
    if (!effectiveCardName) {
      toast({
        title: "Missing Cardholder Name",
        description: "Please enter the name on your card.",
        variant: "destructive"
      })
      return
    }

    const rawCardNumber = cardInfo.number.replace(/\s+/g, '')
    if (rawCardNumber.length < 12) {
      toast({
        title: "Invalid Card Number",
        description: "Please enter a valid card number.",
        variant: "destructive"
      })
      return
    }

    const [expMonth, expYear] = cardInfo.expiry.split('/')
    if (!expMonth || !expYear || expMonth.length !== 2 || expYear.length !== 2) {
      toast({
        title: "Invalid Expiry Date",
        description: "Please enter expiry date as MM/YY.",
        variant: "destructive"
      })
      return
    }

    if (cardInfo.cvv.length < 3) {
      toast({
        title: "Invalid CVV",
        description: "Please enter a valid 3 or 4-digit CVV.",
        variant: "destructive"
      })
      return
    }

    setIsProcessing(true)

    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('wiseking_checkout_customer', JSON.stringify(customerInfo))
      }
      const amountInNGN = getTotalInNGN()
      const origin = typeof window !== 'undefined' ? window.location.origin : ''

      const response = await fetch('/api/flutterwave/charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            ...customerInfo,
            address: customerInfo.address?.trim() || '123 Victoria Island',
            city: customerInfo.city?.trim() || 'Lagos',
            state: customerInfo.state?.trim() || 'Lagos',
            zip: customerInfo.zip?.trim() || '100001',
          },
          card: {
            cardholderName: effectiveCardName,
            number: rawCardNumber,
            expiryMonth: expMonth,
            expiryYear: expYear,
            cvv: cardInfo.cvv,
          },
          amount: amountInNGN,
          usdTotal: total,
          items: cart,
          redirectUrl: `${origin}/payment`,
        }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to process card payment')
      }

      handleChargeResult(data)
    } catch (error: any) {
      console.error('Payment initialization error:', error)
      setIsProcessing(false)
      toast({
        title: "Payment Error",
        description: error?.message || "Failed to process card. Please verify your details.",
        variant: "destructive"
      })
    }
  }

  const handleChargeResult = (result: any) => {
    const { nextAction, chargeId, reference } = result
    setActiveCharge({ chargeId, reference })

    if (nextAction?.type === 'succeeded') {
      completeOrder(reference)
    } else if (nextAction?.type === 'pin') {
      setIsProcessing(false)
      setModalInput('')
      setActiveModal('pin')
    } else if (nextAction?.type === 'otp') {
      setIsProcessing(false)
      setModalInput('')
      setActiveModal('otp')
    } else if (nextAction?.type === 'redirect' && nextAction.url) {
      window.location.href = nextAction.url
    } else if (nextAction?.type === 'instruction') {
      setIsProcessing(false)
      toast({
        title: "Bank Instruction",
        description: nextAction.message || "Please follow the instructions from your bank.",
      })
    } else if (nextAction?.type === 'failed') {
      setIsProcessing(false)
      toast({
        title: "Payment Failed",
        description: nextAction.message || "Payment could not be completed.",
        variant: "destructive"
      })
    } else {
      setIsProcessing(false)
      toast({
        title: "Processing Payment",
        description: "Payment is pending authorization.",
      })
    }
  }

  const handleAuthSubmit = async () => {
    if (!activeCharge || !activeModal || !modalInput.trim()) return

    setIsSubmittingAuth(true)

    try {
      const payload: any = {
        chargeId: activeCharge.chargeId,
        reference: activeCharge.reference,
        type: activeModal,
      }

      if (activeModal === 'pin') payload.pin = modalInput.trim()
      if (activeModal === 'otp') payload.otp = modalInput.trim()

      const response = await fetch('/api/flutterwave/authorize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || `Authorization failed`)
      }

      setActiveModal(null)
      setModalInput('')
      setIsSubmittingAuth(false)
      handleChargeResult(data)
    } catch (error: any) {
      setIsSubmittingAuth(false)
      toast({
        title: "Authorization Error",
        description: error?.message || "Could not authorize code.",
        variant: "destructive"
      })
    }
  }

  const completeOrder = async (reference: string) => {
    try {
      let effectiveCustomer = customerInfo
      if ((!effectiveCustomer.email || !effectiveCustomer.name) && typeof window !== 'undefined') {
        const saved = window.sessionStorage.getItem('wiseking_checkout_customer')
        if (saved) {
          try {
            effectiveCustomer = { ...effectiveCustomer, ...JSON.parse(saved) }
          } catch {
            // ignore parse error
          }
        }
      }

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          customer: effectiveCustomer,
          total: total,
          paymentReference: reference,
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderResponse.ok) {
        throw new Error(orderData.error || 'Failed to create order')
      }

      const hasDigital = cart.some(
        (item) => item.source === 'digital' || String(item.id).startsWith('digital-')
      )
      const hasPhysical = cart.some(
        (item) => item.source !== 'digital' && !String(item.id).startsWith('digital-')
      )

      clearCart()
      setIsProcessing(false)
      toast({
        title: "Order Successful!",
        description: hasDigital && !hasPhysical
          ? "Your digital order is confirmed! Check your email for access details or book your call on Calendly."
          : hasDigital && hasPhysical
          ? "Your order is confirmed! Physical items arrive in 8-30 days, and digital items will be sent to your email."
          : "Your order has been placed and will be processed soon. Delivery will arrive between 8-30 days.",
      })

      if (typeof window !== 'undefined') {
        window.sessionStorage.removeItem('wiseking_checkout_customer')
      }
      const emailParam = effectiveCustomer.email
        ? `&email=${encodeURIComponent(effectiveCustomer.email)}`
        : ''
      window.location.href = `/track?ref=${encodeURIComponent(reference)}${emailParam}&success=true`
    } catch (error: any) {
      console.error('Order creation error:', error)
      setIsProcessing(false)
      toast({
        title: "Order Notice",
        description: "Payment was successful. If your order confirmation is delayed, our support team will finalize it shortly.",
      })
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-center mb-8">Payment</h1>
        <div className="max-w-2xl mx-auto">
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Loading Cart...</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Skeleton className="w-16 h-16 rounded" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-8 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-3xl font-bold">Your Cart is Empty</h1>
        <p className="text-muted-foreground">Add merchandise, templates, or coaching to your cart to continue.</p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button asChild>
            <a href="/#services">Browse Collection &amp; Services</a>
          </Button>
          <Button variant="outline" asChild>
            <a href="/track">Track an Existing Order</a>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-8">Checkout & Payment</h1>
      <div className="max-w-2xl mx-auto">
        {/* Cart Review */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Cart Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                    <div>
                      <h3 className="font-semibold">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {currency === 'USD' ?
                          item.price :
                          `₦${(parseFloat(item.price.replace('$', '')) * exchangeRate).toLocaleString()}`
                        }
                      </p>
                      <Badge variant="secondary">Qty: {item.quantity}</Badge>
                    </div>
                  </div>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => removeFromCart(item.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Shipping Information */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Shipping Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={customerInfo.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={customerInfo.email}
                  onChange={handleInputChange}
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={customerInfo.phone}
                  onChange={handleInputChange}
                  placeholder="0814 000 1892"
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Textarea
                id="address"
                name="address"
                value={customerInfo.address}
                onChange={handleInputChange}
                placeholder="Enter your shipping address"
                rows={2}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  name="city"
                  value={customerInfo.city}
                  onChange={handleInputChange}
                  placeholder="City"
                />
              </div>
              <div>
                <Label htmlFor="state">State</Label>
                <Input
                  id="state"
                  name="state"
                  value={customerInfo.state}
                  onChange={handleInputChange}
                  placeholder="State"
                />
              </div>
              <div>
                <Label htmlFor="zip">ZIP Code</Label>
                <Input
                  id="zip"
                  name="zip"
                  value={customerInfo.zip}
                  onChange={handleInputChange}
                  placeholder="ZIP"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Card Payment Section (v4 Direct Charge) */}
        <Card className="mb-6 border-primary/20 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Payment Card</CardTitle>
              </div>
              <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Encrypted</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <Label htmlFor="cardholder-name">Cardholder Name *</Label>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="same-name-checkbox"
                    checked={sameAsCustomerName}
                    onCheckedChange={(checked) => {
                      const isChecked = Boolean(checked)
                      setSameAsCustomerName(isChecked)
                      if (isChecked) {
                        setCardInfo(prev => ({ ...prev, cardholderName: customerInfo.name }))
                      }
                    }}
                  />
                  <label
                    htmlFor="same-name-checkbox"
                    className="text-xs text-muted-foreground cursor-pointer select-none font-medium hover:text-foreground transition-colors"
                  >
                    Same as full name
                  </label>
                </div>
              </div>
              <Input
                id="cardholder-name"
                value={sameAsCustomerName ? customerInfo.name : cardInfo.cardholderName}
                onChange={(e) => {
                  setSameAsCustomerName(false)
                  setCardInfo(prev => ({ ...prev, cardholderName: e.target.value }))
                }}
                placeholder="Name as it appears on card"
                className="tracking-wide"
                required
              />
            </div>

            <div>
              <Label htmlFor="card-number">Card Number *</Label>
              <div className="relative mt-1">
                <Input
                  id="card-number"
                  value={cardInfo.number}
                  onChange={handleCardNumberChange}
                  placeholder="4111 2222 3333 4444"
                  maxLength={23}
                  className="pr-10 font-mono tracking-wider"
                />
                <CreditCard className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="card-expiry">Expiry Date *</Label>
                <Input
                  id="card-expiry"
                  value={cardInfo.expiry}
                  onChange={handleExpiryChange}
                  placeholder="MM/YY"
                  maxLength={5}
                  className="mt-1 font-mono tracking-wider"
                />
              </div>
              <div>
                <Label htmlFor="card-cvv">CVV / CVC *</Label>
                <div className="relative mt-1">
                  <Input
                    id="card-cvv"
                    type="password"
                    value={cardInfo.cvv}
                    onChange={handleCvvChange}
                    placeholder="123"
                    maxLength={4}
                    className="font-mono tracking-wider pr-10"
                  />
                  <Lock className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Order Summary & Submit */}
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Total Amount:</span>
              <span className="text-lg font-bold">
                {currency === 'USD' ?
                  `$${total.toFixed(2)}` :
                  `₦${getTotalInNGN().toLocaleString()}`
                }
                {currency === 'NGN' && <span className="text-sm text-muted-foreground ml-2">(${total.toFixed(2)} USD)</span>}
              </span>
            </div>
            <div className="flex space-x-4">
              <Button variant="outline" onClick={clearCart} className="flex-1">
                Clear Cart
              </Button>
              <Button
                onClick={initializePayment}
                disabled={isProcessing || cart.length === 0}
                className="flex-1"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing Card...
                  </>
                ) : (
                  `Pay ₦${getTotalInNGN().toLocaleString()}`
                )}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3 text-center flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-muted-foreground" />
              <span>Guaranteed safe & secure checkout with bank-level encryption powered by <a href="https://flutterwave.com" target="_blank" rel="noopener noreferrer">Flutterwave</a>.</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* PIN Authorization Modal */}
      <Dialog open={activeModal === 'pin'} onOpenChange={(open) => !open && setActiveModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enter Card PIN</DialogTitle>
            <DialogDescription>
              Your bank requires your 4-digit card PIN to authorize this transaction.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="pin-input">4-Digit PIN</Label>
            <Input
              id="pin-input"
              type="password"
              maxLength={6}
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value.replace(/\D/g, ''))}
              placeholder="••••"
              className="text-center text-2xl tracking-widest font-mono mt-2"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setActiveModal(null)}>
              Cancel
            </Button>
            <Button onClick={handleAuthSubmit} disabled={isSubmittingAuth || modalInput.length < 4}>
              {isSubmittingAuth ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Authorizing...
                </>
              ) : (
                "Submit PIN"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* OTP Authorization Modal */}
      <Dialog open={activeModal === 'otp'} onOpenChange={(open) => !open && setActiveModal(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enter Bank OTP</DialogTitle>
            <DialogDescription>
              Please enter the One-Time Password (OTP) sent to your registered phone number or email by your bank.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="otp-input">One-Time Password (OTP)</Label>
            <Input
              id="otp-input"
              value={modalInput}
              onChange={(e) => setModalInput(e.target.value.trim())}
              placeholder="Enter OTP"
              className="text-center text-xl tracking-widest font-mono mt-2"
              autoFocus
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setActiveModal(null)}>
              Cancel
            </Button>
            <Button onClick={handleAuthSubmit} disabled={isSubmittingAuth || !modalInput}>
              {isSubmittingAuth ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Verifying OTP...
                </>
              ) : (
                "Verify & Complete Payment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
