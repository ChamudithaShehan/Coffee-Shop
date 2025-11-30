/**
 * Cart Sync Component
 * Syncs client-side localStorage with server-side cookies on page load
 * This ensures SSR and client-side state stay in sync
 */

'use client'

import { useEffect } from 'react'
import { getCartItemsUnified, saveCartItemsUnified, getOrCreateSessionId } from '@/lib/demo-services/unified-storage'
import { getWishlistItemsUnified, saveWishlistItemsUnified, initializeDemoData } from '@/lib/demo-services/unified-storage'

interface CartSyncProps {
  storeSlug: string
  serverCartSessionId?: string
  serverWishlistSessionId?: string
}

export function CartSync({ storeSlug, serverCartSessionId, serverWishlistSessionId }: CartSyncProps) {
  useEffect(() => {
    // Ensure we have session IDs - use server session if available, otherwise get/create from cookie
    const cartSessionId = serverCartSessionId || getOrCreateSessionId(storeSlug, 'cart')
    const wishlistSessionId = serverWishlistSessionId || getOrCreateSessionId(storeSlug, 'wishlist')
    
    // Sync cart: Check localStorage with the specific session ID
    const clientCartItems = getCartItemsUnified(storeSlug, cartSessionId)
    
    if (clientCartItems.length === 0) {
      // Always initialize with demo cart items if empty
      // This ensures demo data is available for the static demo
      initializeDemoData(storeSlug, cartSessionId, 'cart')
    } else {
      // Client has items, ensure they're saved with the correct session ID
      saveCartItemsUnified(storeSlug, clientCartItems, cartSessionId)
    }

    // Sync wishlist: Check localStorage with the specific session ID
    const clientWishlistItems = getWishlistItemsUnified(storeSlug, wishlistSessionId)
    
    if (clientWishlistItems.length === 0) {
      // Always initialize with demo wishlist items if empty
      initializeDemoData(storeSlug, wishlistSessionId, 'wishlist')
    } else {
      // Client has items, ensure they're saved with the correct session ID
      saveWishlistItemsUnified(storeSlug, clientWishlistItems, wishlistSessionId)
    }
  }, [storeSlug, serverCartSessionId, serverWishlistSessionId])

  return null // This component doesn't render anything
}


