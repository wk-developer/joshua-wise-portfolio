import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const apiKey = process.env.PRINTFUL_COLLECTION_API
  console.log('API Key available:', !!apiKey)

  if (!apiKey) {
    return NextResponse.json({ 
      error: 'Missing configuration', 
      details: 'API key not found'
    }, { status: 500 })
  }

  try {
    // First get store information
    const storeResponse = await fetch('https://api.printful.com/stores', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    })

    if (!storeResponse.ok) {
      const storeError = await storeResponse.text()
      return NextResponse.json({ 
        error: 'Failed to fetch store information', 
        details: storeError 
      }, { status: storeResponse.status })
    }

    const storeData = await storeResponse.json()
    console.log('Store data:', storeData)

    if (!storeData.result?.length) {
      return NextResponse.json({ 
        error: 'No stores found', 
        details: 'Please connect a store to your Printful account' 
      }, { status: 404 })
    }

    const storeId = storeData.result[0].id

    // Then get products with the store ID - fetch from both sync and store endpoints
    let allProducts = []
    const limit = 100

    // Function to fetch all products from an endpoint
    const fetchAllFromEndpoint = async (baseUrl: string, fallbackUrl?: string) => {
      let products = []
      let offset = 0
      let endpoint = baseUrl

      while (true) {
        let url = `${endpoint}${endpoint.includes('?') ? '&' : '?'}limit=${limit}&offset=${offset}`
        let response = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        })

        if (!response.ok && offset === 0 && fallbackUrl) {
          endpoint = fallbackUrl
          url = `${endpoint}?limit=${limit}&offset=${offset}`
          response = await fetch(url, {
            headers: {
              'Authorization': `Bearer ${apiKey}`,
              'Content-Type': 'application/json',
            },
          })
        }

        if (!response.ok) {
          if (offset === 0) {
            console.warn(`Failed to fetch from ${endpoint}`)
            return []
          } else {
            break
          }
        }

        const data = await response.json()
        console.log(`Fetched ${data.result?.length || 0} products from ${endpoint} page ${Math.floor(offset / limit) + 1}`)

        if (!data.result || !Array.isArray(data.result)) {
          if (offset === 0) {
            console.warn(`Invalid data format from ${endpoint}`)
            return []
          } else {
            break
          }
        }

        products.push(...data.result)

        if (data.result.length < limit) {
          break
        }

        offset += limit
      }

      return products
    }

    // Fetch from sync/products
    const syncProducts = await fetchAllFromEndpoint(
      `https://api.printful.com/sync/products?store_id=${storeId}`
    )

    // Fetch from store/products
    const storeProducts = await fetchAllFromEndpoint(
      `https://api.printful.com/store/products?store_id=${storeId}`
    )

    // Combine and deduplicate by id
    const productMap = new Map()
    syncProducts.forEach(p => productMap.set(p.id, p))
    storeProducts.forEach(p => productMap.set(p.id, p)) // store products take precedence if same id

    allProducts = Array.from(productMap.values())

    console.log('Total unique products found:', allProducts.length)
    console.log('Products:', allProducts.map(p => ({id: p.id, name: p.name})))

    // Fetch detailed product info for each product to get pricing
    const productsWithDetails = await Promise.all(
      allProducts.map(async (product: any) => {
        try {
          const productResponse = await fetch(
            `https://api.printful.com/store/products/${product.id}?store_id=${storeId}`,
            {
              headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
              },
            }
          )

          let price = 'Price not available'
          let description = product.name
          let image = product.thumbnail_url || '/placeholder.jpg'

          console.log(`Fetching details for product ${product.id}, response status: ${productResponse.status}`)
          if (productResponse.ok) {
            const productData = await productResponse.json()

            if (productData.result) {
              const syncProduct = productData.result

              // Get price from the first sync variant
              if (syncProduct.sync_variants && syncProduct.sync_variants.length > 0) {
                const firstVariant = syncProduct.sync_variants[0]
                price = firstVariant.retail_price ? `$${firstVariant.retail_price}` : 'Price not available'
              }

              // Use description from the sync product if available
              if (syncProduct.sync_product?.name) {
                description = syncProduct.sync_product.name
              }

              // Use better image if available from sync product thumbnail
              if (syncProduct.sync_product?.thumbnail_url) {
                image = syncProduct.sync_product.thumbnail_url
              }
            }
          } else {
            const errorText = await productResponse.text()
            console.error(`Failed to fetch details for product ${product.id} (external_id: ${product.external_id}), status: ${productResponse.status}, error: ${errorText}, using mock price`)
            // Use mock pricing for demo purposes
            price = '$25.99'
          }

          return {
            id: product.id,
            name: product.name,
            price,
            image,
            description,
          }
        } catch (err) {
          console.error('Error processing product:', err, product)
          return {
            id: product.id,
            name: product.name,
            price: 'Price not available',
            image: product.thumbnail_url || '/placeholder.jpg',
            description: product.name,
          }
        }
      })
    )

    const products = productsWithDetails // No need to filter since we always return an object now

    return NextResponse.json(products, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0',
      },
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}