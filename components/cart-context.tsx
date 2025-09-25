'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface MerchandiseItem {
  id: number
  name: string
  price: string
  image: string
  description: string
}

interface CartItem extends MerchandiseItem {
  quantity: number
}

interface CartContextType {
  cart: CartItem[]
  loading: boolean
  currency: 'USD' | 'NGN'
  exchangeRate: number
  addToCart: (item: MerchandiseItem) => void
  removeFromCart: (id: number) => void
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

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [currency, setCurrency] = useState<'USD' | 'NGN'>('USD')
  const exchangeRate = 1600 // USD to NGN exchange rate (you can update this)

  // Load cart from Firebase on mount
  useEffect(() => {
    const loadCart = async () => {
      try {
        const cartDoc = await getDoc(doc(db, 'carts', 'guest-cart'))
        if (cartDoc.exists()) {
          const cartData = cartDoc.data().items as CartItem[]
          setCart(cartData || [])
        }
      } catch (error) {
        console.error('Error loading cart from Firebase:', error)
      } finally {
        setLoading(false)
      }
    }
    loadCart()
  }, [])

  // Save cart to Firebase whenever cart changes
  useEffect(() => {
    if (!loading) {
      const saveCart = async () => {
        try {
          await setDoc(doc(db, 'carts', 'guest-cart'), {
            items: cart,
            updatedAt: new Date()
          })
        } catch (error) {
          console.error('Error saving cart to Firebase:', error)
        }
      }
      saveCart()
    }
  }, [cart, loading])

  const addToCart = (item: MerchandiseItem) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(cartItem => cartItem.id === item.id)
      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.id === item.id
            ? { ...cartItem, quantity: cartItem.quantity + 1 }
            : cartItem
        )
      } else {
        return [...prevCart, { ...item, quantity: 1 }]
      }
    })
  }

  const removeFromCart = (id: number) => {
    setCart(prevCart => prevCart.filter(item => item.id !== id))
  }

  const clearCart = () => {
    setCart([])
  }

  const getTotal = () => {
    return cart.reduce((total, item) => {
      const price = parseFloat(item.price.replace('$', ''))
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