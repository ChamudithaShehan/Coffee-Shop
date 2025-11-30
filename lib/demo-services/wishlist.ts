/**
 * In-Memory Wishlist Service
 * Stores wishlist data in memory (session-based)
 */

import { DEMO_PRODUCTS } from '../demo-data'

// In-memory storage: sessionId -> product IDs
const wishlistStorage = new Map<string, Set<string>>()

/**
 * Get wishlist items for a session
 */
export function getWishlistItems(sessionId: string): string[] {
  const wishlist = wishlistStorage.get(sessionId)
  return wishlist ? Array.from(wishlist) : []
}

/**
 * Add product to wishlist
 */
export function addToWishlist(sessionId: string, productId: string): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  let wishlist = wishlistStorage.get(sessionId)
  if (!wishlist) {
    wishlist = new Set()
    wishlistStorage.set(sessionId, wishlist)
  }

  wishlist.add(productId)
  return { success: true }
}

/**
 * Remove product from wishlist
 */
export function removeFromWishlist(sessionId: string, productId: string): { success: boolean } {
  const wishlist = wishlistStorage.get(sessionId)
  if (wishlist) {
    wishlist.delete(productId)
  }
  return { success: true }
}

/**
 * Check if product is in wishlist
 */
export function isInWishlist(sessionId: string, productId: string): boolean {
  const wishlist = wishlistStorage.get(sessionId)
  return wishlist ? wishlist.has(productId) : false
}

/**
 * Get wishlist count
 */
export function getWishlistCount(sessionId: string): number {
  const wishlist = wishlistStorage.get(sessionId)
  return wishlist ? wishlist.size : 0
}

/**
 * Get wishlist products with full details
 */
export function getWishlistProducts(sessionId: string): any[] {
  const productIds = getWishlistItems(sessionId)
  return productIds
    .map(id => DEMO_PRODUCTS.find(p => p.id === id))
    .filter(p => p !== undefined) as any[]
}

/**
 * Initialize wishlist with demo data
 * Adds a few sample products to the wishlist for demo purposes
 */
export function initializeDemoWishlist(sessionId: string): void {
  // Get first 4-6 products as demo wishlist items
  const demoProductIds = DEMO_PRODUCTS.slice(0, 6).map(p => p.id)
  
  let wishlist = wishlistStorage.get(sessionId)
  if (!wishlist) {
    wishlist = new Set()
    wishlistStorage.set(sessionId, wishlist)
  }
  
  // Add demo products to wishlist
  demoProductIds.forEach(productId => {
    wishlist.add(productId)
  })
}

