export interface MerchandiseVariant {
  id: number | string
  title: string
  price: string
  color?: string
  colorHex?: string
  image?: string
}

export interface MerchandiseItem {
  id: number | string
  name: string
  price: string
  image: string
  description: string
  source?: 'printful' | 'printify' | 'digital'
  shopId?: number | string
  productId?: string | number
  variantId?: number | string
  variants?: MerchandiseVariant[]
}

function cleanDescription(raw: string | undefined | null, fallback: string): string {
  if (!raw) return fallback
  const cleaned = raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(p|div|li|tr|h[1-6])>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()

  return cleaned || fallback
}

export async function fetchPrintifyProducts(): Promise<MerchandiseItem[]> {
  const apiKey = (process.env.PRINTIFY_API || process.env.PRINTIFY_API_KEY || '').trim()
  if (!apiKey) return []

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
    'User-Agent': 'WiseKingPortfolio/1.0',
  }

  try {
    const shopsRes = await fetch('https://api.printify.com/v1/shops.json', {
      headers,
      cache: 'no-store',
    })

    if (!shopsRes.ok) {
      const errText = await shopsRes.text()
      console.error('Failed to fetch Printify shops:', shopsRes.status, errText)
      return []
    }

    const shops = await shopsRes.json()
    if (!Array.isArray(shops) || shops.length === 0) {
      console.warn('No Printify shops found for this account')
      return []
    }

    const items: MerchandiseItem[] = []

    for (const shop of shops) {
      const shopId = shop.id
      let page = 1
      let lastPage = 1

      while (page <= lastPage) {
        const productsRes = await fetch(
          `https://api.printify.com/v1/shops/${shopId}/products.json?page=${page}&limit=10`,
          {
            headers,
            cache: 'no-store',
          }
        )

        if (!productsRes.ok) {
          const errText = await productsRes.text()
          console.error(`Failed to fetch Printify products for shop ${shopId}:`, productsRes.status, errText)
          break
        }

        const payload = await productsRes.json()
        const products = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : []
        lastPage = typeof payload?.last_page === 'number' ? payload.last_page : 1

        for (const product of products) {
          const variants = Array.isArray(product.variants) ? product.variants : []
          const enabledVariants = variants.filter((v: any) => v.is_enabled !== false)
          const selectedVariant =
            enabledVariants.find((v: any) => v.is_default) ||
            enabledVariants[0] ||
            variants.find((v: any) => v.is_default) ||
            variants[0]

          // Printify stores variant price in USD cents (e.g., 2499 -> $24.99)
          const price =
            typeof selectedVariant?.price === 'number' && selectedVariant.price > 0
              ? `$${(selectedVariant.price / 100).toFixed(2)}`
              : 'Price not available'

          const images = Array.isArray(product.images) ? product.images : []
          const defaultImage =
            images.find((img: any) => img.is_default && img.src) ||
            (selectedVariant
              ? images.find(
                  (img: any) =>
                    Array.isArray(img.variant_ids) &&
                    img.variant_ids.includes(selectedVariant.id) &&
                    img.src
                )
              : undefined) ||
            images.find((img: any) => img.src)

          const title = product.title || 'Custom Merchandise'
          const description = cleanDescription(product.description, title)

          // Build color lookup from Printify options (type === 'color')
          const colorOptionMap = new Map<number | string, { title: string; hex?: string }>()
          const options = Array.isArray(product.options) ? product.options : []
          for (const opt of options) {
            if (opt?.type === 'color' && Array.isArray(opt.values)) {
              for (const val of opt.values) {
                if (val?.id !== undefined) {
                  colorOptionMap.set(val.id, {
                    title: val.title || '',
                    hex: Array.isArray(val.colors) ? val.colors[0] : undefined,
                  })
                }
              }
            }
          }

          // Map variant_id -> mockup image URL (prefer front/default mockup over other angles)
          const variantImageMap = new Map<number | string, string>()
          for (const img of images) {
            if (!img?.src || !Array.isArray(img.variant_ids)) continue
            for (const vid of img.variant_ids) {
              const existing = variantImageMap.get(vid)
              if (!existing || img.position === 'front' || (img.is_default && !existing)) {
                variantImageMap.set(vid, img.src)
              }
            }
          }

          // Prioritize variants that have mockup images, then keep remaining enabled variants
          const validEnabled = enabledVariants.filter(
            (v: any) => typeof v.price === 'number' && v.price > 0
          )
          const withImages = validEnabled.filter((v: any) => variantImageMap.has(v.id))
          const withoutImages = validEnabled.filter((v: any) => !variantImageMap.has(v.id))
          const prioritizedVariants = [...withImages, ...withoutImages].slice(0, 80)

          const mappedVariants: MerchandiseVariant[] = prioritizedVariants.map((v: any) => {
              let color: string | undefined
              let colorHex: string | undefined
              if (Array.isArray(v.options)) {
                for (const optId of v.options) {
                  const found = colorOptionMap.get(optId)
                  if (found) {
                    color = found.title || undefined
                    colorHex = found.hex
                    break
                  }
                }
              }
              return {
                id: v.id,
                title: v.title || 'Default',
                price: `$${(v.price / 100).toFixed(2)}`,
                color,
                colorHex,
                image: variantImageMap.get(v.id),
              }
            })

          items.push({
            id: `printify-${product.id}`,
            name: title,
            price,
            image: defaultImage?.src || '/placeholder.jpg',
            description,
            source: 'printify',
            shopId,
            productId: product.id,
            variantId: selectedVariant?.id,
            variants: mappedVariants.length > 1 ? mappedVariants : undefined,
          })
        }

        page += 1
      }
    }

    return items
  } catch (error) {
    console.error('Error fetching Printify products:', error)
    return []
  }
}

export async function fetchPrintfulProducts(): Promise<MerchandiseItem[]> {
  const apiKey = (process.env.PRINTFUL_COLLECTION_API || '').trim()
  if (!apiKey) return []

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  }

  try {
    const storeResponse = await fetch('https://api.printful.com/stores', {
      headers,
      cache: 'no-store',
    })

    if (!storeResponse.ok) {
      console.warn('Failed to fetch Printful store information:', storeResponse.status)
      return []
    }

    const storeData = await storeResponse.json()
    if (!storeData.result?.length) {
      return []
    }

    const storeId = storeData.result[0].id
    const limit = 100

    const fetchAllFromEndpoint = async (baseUrl: string) => {
      const products: any[] = []
      let offset = 0

      while (true) {
        const url = `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}limit=${limit}&offset=${offset}`
        const response = await fetch(url, {
          headers,
          cache: 'no-store',
        })

        if (!response.ok) {
          break
        }

        const data = await response.json()
        if (!data.result || !Array.isArray(data.result)) {
          break
        }

        products.push(...data.result)
        if (data.result.length < limit) {
          break
        }

        offset += limit
      }

      return products
    }

    const [syncProducts, storeProducts] = await Promise.all([
      fetchAllFromEndpoint(`https://api.printful.com/sync/products?store_id=${storeId}`),
      fetchAllFromEndpoint(`https://api.printful.com/store/products?store_id=${storeId}`),
    ])

    const productMap = new Map<any, any>()
    syncProducts.forEach((p) => productMap.set(p.id, p))
    storeProducts.forEach((p) => productMap.set(p.id, p))

    const allProducts = Array.from(productMap.values())

    const productsWithDetails = await Promise.all(
      allProducts.map(async (product: any): Promise<MerchandiseItem> => {
        try {
          const productResponse = await fetch(
            `https://api.printful.com/store/products/${product.id}?store_id=${storeId}`,
            {
              headers,
              cache: 'no-store',
            }
          )

          let price = 'Price not available'
          let description = product.name
          let image = product.thumbnail_url || '/placeholder.jpg'
          let variantId: number | string | undefined = undefined
          let mappedVariants: MerchandiseVariant[] = []

          if (productResponse.ok) {
            const productData = await productResponse.json()
            if (productData.result) {
              const syncProduct = productData.result

              if (syncProduct.sync_variants && syncProduct.sync_variants.length > 0) {
                const firstVariant = syncProduct.sync_variants[0]
                price = firstVariant.retail_price ? `$${firstVariant.retail_price}` : 'Price not available'
                variantId = firstVariant.id || firstVariant.variant_id

                mappedVariants = syncProduct.sync_variants
                  .filter((v: any) => v.retail_price)
                  .slice(0, 80)
                  .map((v: any) => {
                    const rawName = String(v.name || 'Default')
                    const shortTitle = rawName.includes(' - ')
                      ? rawName.split(' - ').slice(1).join(' - ')
                      : rawName
                    const previewFile = Array.isArray(v.files)
                      ? v.files.find((f: any) => f.type === 'preview' && f.preview_url)
                      : undefined
                    return {
                      id: v.id || v.variant_id,
                      title: shortTitle || 'Default',
                      price: `$${v.retail_price}`,
                      color: v.color || undefined,
                      image: previewFile?.preview_url || v.product?.image || undefined,
                    }
                  })
              }

              if (syncProduct.sync_product?.name) {
                description = syncProduct.sync_product.name
              }

              if (syncProduct.sync_product?.thumbnail_url) {
                image = syncProduct.sync_product.thumbnail_url
              }
            }
          } else {
            price = '$25.99'
          }

          return {
            id: product.id,
            name: product.name,
            price,
            image,
            description,
            source: 'printful',
            shopId: storeId,
            productId: product.id,
            variantId,
            variants: mappedVariants.length > 1 ? mappedVariants : undefined,
          }
        } catch (err) {
          console.error('Error processing Printful product:', err)
          return {
            id: product.id,
            name: product.name,
            price: 'Price not available',
            image: product.thumbnail_url || '/placeholder.jpg',
            description: product.name,
            source: 'printful',
            shopId: storeId,
            productId: product.id,
          }
        }
      })
    )

    return productsWithDetails
  } catch (error) {
    console.error('Error fetching Printful products:', error)
    return []
  }
}

export async function getAllMerchandise(): Promise<MerchandiseItem[]> {
  const [printifyProducts, printfulProducts] = await Promise.all([
    fetchPrintifyProducts(),
    fetchPrintfulProducts(),
  ])

  // Put newly added Printify products alongside existing Printful collection products
  return [...printifyProducts, ...printfulProducts]
}
