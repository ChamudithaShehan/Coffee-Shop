/**
 * Cart Hydration Component
 * Ensures cart items from server are available in client localStorage immediately
 * This runs synchronously on page load to prevent "Item not in cart" errors
 */

'use client'

import { useEffect, useRef } from 'react'
import { getCartItemsUnified, saveCartItemsUnified } from '@/lib/demo-services/unified-storage'
import { getWishlistItemsUnified, saveWishlistItemsUnified, initializeDemoData, getOrCreateSessionId } from '@/lib/demo-services/unified-storage'
import { DEMO_PRODUCTS } from '@/lib/demo-data'

interface CartHydrationProps {
  storeSlug: string
  serverCartSessionId?: string
  serverWishlistSessionId?: string
  serverCartItems?: Array<{
    productId: string
    quantity: number
    price: number
    name: string
    image: string
  }>
}

export function CartHydration({ 
  storeSlug, 
  serverCartSessionId, 
  serverWishlistSessionId,
  serverCartItems 
}: CartHydrationProps) {
  const hasInitialized = useRef(false)

  useEffect(() => {
    // Only run once
    if (hasInitialized.current) return
    hasInitialized.current = true

    // Get or create session IDs
    const cartSessionId = serverCartSessionId || getOrCreateSessionId(storeSlug, 'cart')
    const wishlistSessionId = serverWishlistSessionId || getOrCreateSessionId(storeSlug, 'wishlist')

    // Hydrate cart: Use server items if provided, otherwise check localStorage, otherwise initialize
    if (serverCartItems && serverCartItems.length > 0) {
      // Server has items - sync them to localStorage
      saveCartItemsUnified(storeSlug, serverCartItems, cartSessionId)
    } else {
      const clientCartItems = getCartItemsUnified(storeSlug, cartSessionId)
      if (clientCartItems.length === 0) {
        // Initialize with demo items
        initializeDemoData(storeSlug, cartSessionId, 'cart')
      }
    }

    // Hydrate wishlist
    const clientWishlistItems = getWishlistItemsUnified(storeSlug, wishlistSessionId)
    if (clientWishlistItems.length === 0) {
      // Initialize with demo items
      initializeDemoData(storeSlug, wishlistSessionId, 'wishlist')
    } else {
      // Ensure it's saved with correct session ID
      saveWishlistItemsUnified(storeSlug, clientWishlistItems, wishlistSessionId)
    }
  }, [storeSlug, serverCartSessionId, serverWishlistSessionId, serverCartItems])

  return null
}

