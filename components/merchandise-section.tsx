'use client'

import { useState, useEffect } from 'react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/components/cart-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"

interface MerchandiseItem {
  id: number
  name: string
  price: string
  image: string
  description: string
}

// Merchandise
export function MerchandiseSection() {
  const [merchandiseItems, setMerchandiseItems] = useState<MerchandiseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { addToCart, currency, setCurrency, exchangeRate } = useCart()
  const { toast } = useToast()

  useEffect(() => {
    setLoading(true)
    fetch(`/api/merchandise?t=${Date.now()}`)
      .then(async res => {
        const data = await res.json()
        if (data.error) {
          setError(`${data.error}${data.details ? ` - ${data.details}` : ''}`)
        } else {
          setMerchandiseItems(data)
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Fetch error:', err)
        setError('Failed to load merchandise - ' + err.message)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <section className="py-16 bg-background border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Custom Collection</h2>
            <p className="text-lg text-muted-foreground">Loading...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section className="py-16 bg-background border-t border-border/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Custom Collection</h2>
            <p className="text-lg text-red-500">{error}</p>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="py-16 bg-background border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Custom Collection</h2>
          <p className="text-lg text-muted-foreground mb-6">
            Show your support with our exclusive merchandise collection
          </p>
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
        </div>

        <div className="relative">
          <Carousel
            opts={{
              align: "start",
              loop: true,
            }}
            className="w-full max-w-5xl mx-auto"
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {merchandiseItems.map((item) => (
                <CarouselItem key={item.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div className="aspect-square mb-4 overflow-hidden rounded-lg">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{item.name}</h3>
                      <p className="text-sm text-muted-foreground mb-4">{item.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xl font-bold">
                          {item.price !== 'Price not available' ? (
                            currency === 'USD' ?
                              item.price :
                              `₦${(parseFloat(item.price.replace('$', '')) * exchangeRate).toLocaleString()}`
                          ) : 'Not Available'}
                        </span>
                        <button
                          onClick={() => {
                            addToCart(item)
                            toast({
                              title: "Successfully added to cart",
                            })
                          }}
                          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                        >
                          Add to Cart
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>
    </section>
  )
}