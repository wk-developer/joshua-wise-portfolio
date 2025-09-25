'use client'

import { useState } from "react"
import { useCart } from "@/components/cart-context"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"

export default function PaymentPage() {
  const { cart, loading, currency, exchangeRate, removeFromCart, getTotal, getTotalInNGN, clearCart } = useCart()
  const { toast } = useToast()
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: 'NG' // Default to Nigeria since using Paystack
  })
  const [isProcessing, setIsProcessing] = useState(false)

  const total = getTotal()
  const paystackKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || 'pk_test_fallback_key'

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setCustomerInfo(prev => ({ ...prev, [name]: value }))
  }

  const initializePayment = async () => {
    // Validate required fields
    if (!customerInfo.name || !customerInfo.email) {
      toast({
        title: "Missing Information",
        description: "Please fill in your name and email address.",
        variant: "destructive"
      })
      return
    }

    setIsProcessing(true)

    try {
      // Initialize Paystack payment - always use NGN for Paystack
      const amountInNGN = getTotalInNGN()
      const paymentData = {
        key: paystackKey,
        email: customerInfo.email,
        amount: Math.round(amountInNGN * 100), // Convert to kobo (Paystack uses kobo)
        currency: 'NGN', // Nigerian Naira
        ref: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        callback: (response: any) => {
          handlePaymentSuccess(response)
        },
        onClose: () => {
          setIsProcessing(false)
          toast({
            title: "Payment Cancelled",
            description: "Payment was cancelled by user.",
          })
        }
      }

      // Use Paystack inline
      const paystack = (window as any).PaystackPop
      if (paystack) {
        paystack.setup(paymentData).openIframe()
      } else {
        throw new Error('Paystack not loaded')
      }
    } catch (error) {
      console.error('Payment initialization error:', error)
      setIsProcessing(false)
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive"
      })
    }
  }

  const handlePaymentSuccess = async (response: any) => {
    try {
      // Verify payment with Paystack (optional but recommended)
      const verifyResponse = await fetch(`/api/verify-payment?reference=${response.reference}`)
      const verifyData = await verifyResponse.json()

      if (!verifyData.success) {
        throw new Error('Payment verification failed')
      }

      // Create Printful order (always use USD for Printful)
      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: cart,
          customer: customerInfo,
          total: total, // USD total for Printful
          paymentReference: response.reference,
        }),
      })

      const orderData = await orderResponse.json()

      if (!orderResponse.ok) {
        throw new Error(orderData.error || 'Failed to create order')
      }

      // Success - clear cart and show success message
      clearCart()
      setIsProcessing(false)
      toast({
        title: "Order Successful!",
        description: "Your order has been placed and will be processed soon. Delivery will arrive between 8-30 days.",
      })

      // Redirect to success page or show success message
      window.location.href = '/?success=true'

    } catch (error) {
      console.error('Order creation error:', error)
      setIsProcessing(false)
      toast({
        title: "Order Error",
        description: "Payment successful but order creation failed. Please contact support.",
        variant: "destructive"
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
      <div className="container mx-auto px-4 py-16">
        <h1 className="text-3xl font-bold text-center mb-8">Payment</h1>
        <p className="text-center text-muted-foreground">Your cart is empty.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold text-center mb-8">Payment</h1>
      <div className="max-w-2xl mx-auto">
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

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Shipping Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={customerInfo.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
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
                  placeholder="Enter your email"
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
                rows={3}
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

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <span className="text-lg font-semibold">Total:</span>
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
                {isProcessing ? 'Processing...' : `Pay ₦${getTotalInNGN().toLocaleString()} with Paystack`}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground mt-3 text-center">
              Note: Paystack accepts all international payments but it must be converted to Naira. You don't have to worry, our system already handles this conversion for you.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}