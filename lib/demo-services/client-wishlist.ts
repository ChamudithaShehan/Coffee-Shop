/**
 * Client-Side Wishlist Service
 * Uses localStorage to persist wishlist data
 * Syncs with cookies for server-side compatibility
 */

import { DEMO_PRODUCTS } from '../demo-data'
import { getWishlistItemsUnified, saveWishlistItemsUnified } from './unified-storage'

/**
 * Get wishlist items from unified storage
 * Uses the session ID from cookie to ensure consistency
 */
function getWishlistStorage(storeSlug: string): string[] {
  // Get session ID from cookie first
  const cookieName = `wishlist_session_${storeSlug}`
  const cookies = document.cookie.split(';')
  let sessionId: string | null = null
  
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === cookieName && value) {
      sessionId = value
      break
    }
  }
  
  // Use unified storage with the session ID
  return getWishlistItemsUnified(storeSlug, sessionId || undefined)
}

/**
 * Save wishlist items to unified storage
 * Uses the session ID from cookie to ensure consistency
 */
function saveWishlistStorage(storeSlug: string, productIds: string[]): void {
  // Get session ID from cookie first
  const cookieName = `wishlist_session_${storeSlug}`
  const cookies = document.cookie.split(';')
  let sessionId: string | null = null
  
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === cookieName && value) {
      sessionId = value
      break
    }
  }
  
  // Use unified storage with the session ID
  saveWishlistItemsUnified(storeSlug, productIds, sessionId || undefined)
}

/**
 * Get wishlist items
 */
export function getWishlistItems(storeSlug: string): string[] {
  return getWishlistStorage(storeSlug)
}

/**
 * Add product to wishlist
 */
export function addToWishlist(storeSlug: string, productId: string): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  const items = getWishlistStorage(storeSlug)
  if (!items.includes(productId)) {
    items.push(productId)
    saveWishlistStorage(storeSlug, items)
  }
  
  return { success: true }
}

/**
 * Remove product from wishlist
 */
export function removeFromWishlist(storeSlug: string, productId: string): { success: boolean } {
  const items = getWishlistStorage(storeSlug)
  const filtered = items.filter(id => id !== productId)
  saveWishlistStorage(storeSlug, filtered)
  return { success: true }
}

/**
 * Check if product is in wishlist
 */
export function isInWishlist(storeSlug: string, productId: string): boolean {
  const items = getWishlistStorage(storeSlug)
  return items.includes(productId)
}

/**
 * Get wishlist count
 */
export function getWishlistCount(storeSlug: string): number {
  return getWishlistStorage(storeSlug).length
}

/**
 * Get wishlist products with full details
 */
export function getWishlistProducts(storeSlug: string): any[] {
  const productIds = getWishlistStorage(storeSlug)
  return productIds
    .map(id => DEMO_PRODUCTS.find(p => p.id === id))
    .filter(p => p !== undefined) as any[]
}

