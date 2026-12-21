'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { MerchandiseItem } from '@/lib/merchandise'

interface CartItem extends MerchandiseItem {
  quantity: number
}

interface CartContextType {
  cart: CartItem[]
  loading: boolean
  currency: 'USD' | 'NGN'
  exchangeRate: number
  addToCart: (item: MerchandiseItem) => void
  removeFromCart: (id: number | string) => void
  clearCart: () => void
  setCurrency: (currency: 'USD' | 'NGN') => void
  getTotal: () => number
  getTotalInNGN: () => number
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

const LOCAL_CART_KEY = 'wiseking_cart_items'

function sanitizeCartItems(items: CartItem[]): CartItem[] {
  return items.map((item) => {
    const clean: CartItem = {
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      description: item.description,
      quantity: item.quantity,
    }
    if (item.source !== undefined) clean.source = item.source
    if (item.shopId !== undefined) clean.shopId = item.shopId
    if (item.productId !== undefined) clean.productId = item.productId
    if (item.variantId !== undefined) clean.variantId = item.variantId
    return clean
  })
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currency, setCurrency] = useState<'USD' | 'NGN'>('USD')
  const exchangeRate = 1600 // USD to NGN exchange rate (you can update this)

  // Load cart from localStorage immediately, then sync with Firebase on mount
  useEffect(() => {
    const loadCart = async () => {
      let localItems: CartItem[] = []
      try {
        const raw = typeof window !== 'undefined' ? window.localStorage.getItem(LOCAL_CART_KEY) : null
        if (raw) {
          const parsed = JSON.parse(raw)
          if (Array.isArray(parsed)) {
            localItems = parsed
            setCart(localItems)
          }
        }
      } catch (e) {
        console.error('Error reading local cart:', e)
      }

      try {
        const cartDoc = await getDoc(doc(db, 'carts', 'guest-cart'))
        if (cartDoc.exists()) {
          const cartData = cartDoc.data().items as CartItem[]
          if (Array.isArray(cartData) && (cartData.length > 0 || localItems.length === 0)) {
            setCart(cartData)
            if (typeof window !== 'undefined') {
              window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cartData))
            }
          }
        }
      } catch (error) {
        console.error('Error loading cart from Firebase:', error)
      } finally {
        setLoading(false)
      }
    }
    loadCart()
  }, [])

  // Save cart to localStorage and Firebase whenever cart changes
  useEffect(() => {
    if (!loading) {
      const cleanCart = sanitizeCartItems(cart)
      try {
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cleanCart))
        }
      } catch (e) {
        console.error('Error saving local cart:', e)
      }

      const saveCart = async () => {
        try {
          await setDoc(doc(db, 'carts', 'guest-cart'), {
            items: cleanCart,
            updatedAt: new Date()
          })
        } catch (error) {
          console.error('Error saving cart to Firebase:', error)
        }
      }
      saveCart()
    }
  }, [cart, loading])

  const persistLocalCart = (items: CartItem[]) => {
    try {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(sanitizeCartItems(items)))
      }
    } catch (e) {
      console.error('Error saving local cart:', e)
    }
  }

  const addToCart = (item: MerchandiseItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id)
      const nextCart = existingItem
        ? prevCart.map(cartItem =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: cartItem.quantity + 1 }
              : cartItem
          )
        : [...prevCart, { ...item, quantity: 1 }]
      persistLocalCart(nextCart)
      return nextCart
    })
  }

  const removeFromCart = (id: number | string) => {
    setCart(prevCart => {
      const nextCart = prevCart.filter(item => item.id !== id)
      persistLocalCart(nextCart)
      return nextCart
    })
  }

  const clearCart = () => {
    persistLocalCart([])
    setCart([])
  }

  const getTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price.replace('$', '')) || 0
      return total + price * item.quantity
    }, 0)
  }

  const getTotalInNGN = () => {
    const usdTotal = getTotal()
    return usdTotal * exchangeRate
  }

  return (
    <CartContext.Provider value={{ cart, loading, currency, exchangeRate, addToCart, removeFromCart, clearCart, setCurrency, getTotal, getTotalInNGN }}>
      {children}
    </CartContext.Provider>
  )
}