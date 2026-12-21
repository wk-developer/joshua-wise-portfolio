'use client'

import { useState, useEffect, useRef } from 'react'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { Card, CardContent } from "@/components/ui/card"
import { useCart } from "@/components/cart-context"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { LayoutGrid, ChevronUp } from "lucide-react"
import type { MerchandiseItem } from "@/lib/merchandise"

interface MerchandiseSectionProps {
  initialItems?: MerchandiseItem[]
}

// Skeleton card shown while hydrating or if no items are available yet
function SkeletonCard() {
  return (
    <Card className="h-full">
      <CardContent className="p-6">
        <div className="aspect-square mb-4 rounded-lg bg-muted animate-pulse" />
        <div className="h-5 w-3/4 rounded bg-muted animate-pulse mb-2" />
        <div className="h-4 w-full rounded bg-muted animate-pulse mb-1" />
        <div className="h-4 w-5/6 rounded bg-muted animate-pulse mb-4" />
        <div className="flex items-center justify-between">
          <div className="h-7 w-16 rounded bg-muted animate-pulse" />
          <div className="h-9 w-24 rounded bg-muted animate-pulse" />
        </div>
      </CardContent>
    </Card>
  )
}

const COLOR_NAME_HEX: Record<string, string> = {
  black: '#111111',
  white: '#ffffff',
  navy: '#1e293b',
  red: '#dc2626',
  blue: '#2563eb',
  royal: '#1d4ed8',
  grey: '#6b7280',
  gray: '#6b7280',
  heather: '#9ca3af',
  pink: '#f472b6',
  purple: '#7c3aed',
  lilac: '#c084fc',
  green: '#16a34a',
  forest: '#14532d',
  orange: '#f97316',
  yellow: '#eab308',
  gold: '#ca8a04',
  brown: '#78350f',
  maroon: '#7f1d1d',
  sand: '#d6c7b2',
  natural: '#e7e5e4',
  ash: '#e5e7eb',
}

function resolveColorHex(colorName?: string, hex?: string): string {
  if (hex) return hex
  if (!colorName) return '#d4d4d8'
  const lower = colorName.toLowerCase()
  for (const [key, val] of Object.entries(COLOR_NAME_HEX)) {
    if (lower.includes(key)) return val
  }
  return '#d4d4d8'
}

function ProductCard({
  item,
  currency,
  exchangeRate,
  onAddToCart,
}: {
  item: MerchandiseItem
  currency: 'USD' | 'NGN'
  exchangeRate: number
  onAddToCart: (item: MerchandiseItem) => void
}) {
  const variants = item.variants || []
  const uniqueColors = Array.from(
    new Map(
      variants
        .filter((v) => v.color)
        .map((v) => [v.color!, { color: v.color!, hex: resolveColorHex(v.color, v.colorHex) }])
    ).values()
  )

  const defaultVariant =
    variants.find((v) => String(v.id) === String(item.variantId)) || variants[0]

  const [selectedColor, setSelectedColor] = useState<string>(defaultVariant?.color || '')
  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    defaultVariant ? String(defaultVariant.id) : ''
  )
  const preloadedRef = useRef(false)

  const preloadColorImages = () => {
    if (preloadedRef.current || typeof window === 'undefined') return
    preloadedRef.current = true
    const urls = new Set(variants.map((v) => v.image).filter(Boolean) as string[])
    urls.forEach((url) => {
      const img = new window.Image()
      img.src = url
    })
  }

  const filteredVariants = selectedColor
    ? variants.filter((v) => v.color === selectedColor)
    : variants

  const activeVariant =
    variants.find((v) => String(v.id) === selectedVariantId) || filteredVariants[0]
  const displayPrice = activeVariant ? activeVariant.price : item.price
  const displayImage = activeVariant?.image || item.image

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    const firstForColor = variants.find((v) => v.color === color)
    if (firstForColor) {
      setSelectedVariantId(String(firstForColor.id))
    }
  }

  const handleAdd = () => {
    if (activeVariant) {
      onAddToCart({
        ...item,
        id: `${item.id}-${activeVariant.id}`,
        name: `${item.name} (${activeVariant.title})`,
        price: activeVariant.price,
        image: displayImage,
        variantId: activeVariant.id,
      })
    } else {
      onAddToCart(item)
    }
  }

  return (
    <Card
      className="h-full"
      onMouseEnter={preloadColorImages}
      onTouchStart={preloadColorImages}
    >
      <CardContent className="p-6 flex flex-col h-full">
        <div className="aspect-square mb-4 overflow-hidden rounded-lg relative bg-muted/20">
          <img
            src={displayImage}
            alt={item.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>
        <h3 className="font-semibold text-lg mb-2 line-clamp-2">{item.name}</h3>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2 flex-1">{item.description}</p>
        {uniqueColors.length > 1 && (
          <div className="mb-3">
            <div className="text-xs text-muted-foreground mb-1.5">
              Color: <span className="font-medium text-foreground">{selectedColor || uniqueColors[0].color}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {uniqueColors.slice(0, 10).map((c) => {
                const isSelected = c.color === selectedColor
                return (
                  <button
                    key={c.color}
                    type="button"
                    title={c.color}
                    aria-label={`Select color ${c.color}`}
                    onClick={() => handleColorSelect(c.color)}
                    className={`w-5 h-5 rounded-full border transition-transform ${
                      isSelected ? 'ring-2 ring-primary ring-offset-1 scale-110 border-primary' : 'border-border hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                )
              })}
            </div>
          </div>
        )}
        {filteredVariants.length > 1 && (
          <div className="mb-4">
            <select
              aria-label={`Select option for ${item.name}`}
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-xs shadow-xs focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {filteredVariants.map((variant) => (
                <option key={variant.id} value={String(variant.id)}>
                  {variant.title} — {currency === 'USD' ? variant.price : `₦${(parseFloat(variant.price.replace('$', '')) * exchangeRate).toLocaleString()}`}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="flex items-center justify-between mt-auto">
          <span className="text-xl font-bold">
            {displayPrice !== 'Price not available' ? (
              currency === 'USD' ?
                displayPrice :
                `₦${(parseFloat(displayPrice.replace('$', '')) * exchangeRate).toLocaleString()}`
            ) : 'Not Available'}
          </span>
          <button
            disabled={displayPrice === 'Price not available'}
            onClick={handleAdd}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Add to Cart
          </button>
        </div>
      </CardContent>
    </Card>
  )
}

// Merchandise
export function MerchandiseSection({ initialItems = [] }: MerchandiseSectionProps) {
  const [merchandiseItems, setMerchandiseItems] = useState<MerchandiseItem[]>(initialItems)
  const [showAllGrid, setShowAllGrid] = useState(false)
  const { addToCart, currency, setCurrency, exchangeRate } = useCart()
  const { toast } = useToast()

  useEffect(() => {
    const hasPrintify = initialItems.some((item) => item.source === 'printify')
    const hasPrintful = initialItems.some((item) => item.source === 'printful')
    const hasVariantImages = initialItems.some((item) =>
      item.variants?.some((v) => Boolean(v.image))
    )
    if (initialItems.length > 0) {
      setMerchandiseItems(initialItems)
      if (hasPrintify && hasPrintful && hasVariantImages) return
    }
    let isMounted = true
    fetch('/api/merchandise')
      .then(res => res.json())
      .then(data => {
        if (isMounted && Array.isArray(data) && data.length > 0) {
          setMerchandiseItems(data)
        }
      })
      .catch(err => {
        console.error('Merchandise fetch fallback error:', err)
      })
    return () => {
      isMounted = false
    }
  }, [initialItems])

  const isLoading = merchandiseItems.length === 0

  return (
    <section className="py-16 bg-background border-t border-border/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Custom Collection</h2>
          {isLoading ? (
            <p className="text-lg text-muted-foreground">
              Show your support with our exclusive merchandise collection
            </p>
          ) : (
            <>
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
            </>
          )}
        </div>

        {showAllGrid && !isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {merchandiseItems.map((item) => (
              <ProductCard
                key={item.id}
                item={item}
                currency={currency}
                exchangeRate={exchangeRate}
                onAddToCart={(selected) => {
                  addToCart(selected)
                  toast({
                    title: "Successfully added to cart",
                  })
                }}
              />
            ))}
          </div>
        ) : (
          <div className="relative">
            <Carousel
              opts={{
                align: "start",
                loop: true,
              }}
              className="w-full max-w-5xl mx-auto"
            >
              <CarouselContent className="-ml-2 md:-ml-4">
                {isLoading
                  ? // Show 3 skeleton placeholders while loading
                  [1, 2, 3].map((n) => (
                    <CarouselItem key={n} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                      <SkeletonCard />
                    </CarouselItem>
                  ))
                  : merchandiseItems.map((item) => (
                    <CarouselItem key={item.id} className="pl-2 md:pl-4 md:basis-1/2 lg:basis-1/3">
                      <ProductCard
                        item={item}
                        currency={currency}
                        exchangeRate={exchangeRate}
                        onAddToCart={(selected) => {
                          addToCart(selected)
                          toast({
                            title: "Successfully added to cart",
                          })
                        }}
                      />
                    </CarouselItem>
                  ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </div>
        )}

        {!isLoading && merchandiseItems.length > 0 && (
          <div className="flex justify-center mt-10">
            <Button
              variant="outline"
              onClick={() => setShowAllGrid((prev) => !prev)}
              className="gap-2 px-6"
            >
              {showAllGrid ? (
                <>
                  <ChevronUp className="w-4 h-4" />
                  Show Less
                </>
              ) : (
                <>
                  <LayoutGrid className="w-4 h-4" />
                  See More Products ({merchandiseItems.length})
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
