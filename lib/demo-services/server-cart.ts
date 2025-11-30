/**
 * Server-Side Cart Service
 * Reads from cookies and provides data for SSR
 * Client-side updates happen via client-cart.ts which syncs with cookies
 */

'use server'

import { cookies } from 'next/headers'
import { DEMO_PRODUCTS } from '../demo-data'

// Import DEMO_PRODUCTS is already done above

export interface CartItem {
  productId: string
  quantity: number
  price: number
  name: string
  image: string
}

// In-memory storage for server-side (temporary, client will sync via CartSync component)
// This is just for SSR - actual data lives in client localStorage
const serverCartStorage = new Map<string, CartItem[]>()
const serverWishlistStorage = new Map<string, string[]>()

/**
 * Get or create session ID from cookies
 */
async function getOrCreateSessionId(storeSlug: string, type: 'cart' | 'wishlist'): Promise<string> {
  const cookieStore = await cookies()
  const cookieName = `${type}_session_${storeSlug}`
  let sessionId = cookieStore.get(cookieName)?.value

  if (!sessionId) {
    const { randomUUID } = await import('crypto')
    sessionId = randomUUID()
    cookieStore.set(cookieName, sessionId, {
      httpOnly: false, // Allow client-side access so CartSync can read it
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })
  }

  return sessionId
}

/**
 * Get cart items for server-side rendering
 */
export async function getCartItemsServer(storeSlug: string): Promise<CartItem[]> {
  const sessionId = await getOrCreateSessionId(storeSlug, 'cart')
  return serverCartStorage.get(sessionId) || []
}

/**
 * Get cart count for server-side rendering
 */
export async function getCartCountServer(storeSlug: string): Promise<number> {
  const items = await getCartItemsServer(storeSlug)
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Get cart items with full product details
 */
export async function getCartItemsWithDetailsServer(storeSlug: string): Promise<Array<CartItem & { product: any }>> {
  const items = await getCartItemsServer(storeSlug)
  return items.map(item => {
    const product = DEMO_PRODUCTS.find(p => p.id === item.productId)
    return {
      ...item,
      product: product || null,
    }
  }).filter(item => item.product !== null)
}

/**
 * Get wishlist items for server-side rendering
 */
export async function getWishlistItemsServer(storeSlug: string): Promise<string[]> {
  const sessionId = await getOrCreateSessionId(storeSlug, 'wishlist')
  return serverWishlistStorage.get(sessionId) || []
}

/**
 * Get wishlist count for server-side rendering
 */
export async function getWishlistCountServer(storeSlug: string): Promise<number> {
  const items = await getWishlistItemsServer(storeSlug)
  return items.length
}

/**
 * Get wishlist products with full details
 */
export async function getWishlistProductsServer(storeSlug: string): Promise<any[]> {
  const productIds = await getWishlistItemsServer(storeSlug)
  return productIds
    .map(id => DEMO_PRODUCTS.find(p => p.id === id))
    .filter(p => p !== undefined) as any[]
}

/**
 * Initialize demo wishlist (for first-time visitors)
 */
export async function initializeDemoWishlistServer(storeSlug: string): Promise<void> {
  const sessionId = await getOrCreateSessionId(storeSlug, 'wishlist')
  const existing = serverWishlistStorage.get(sessionId)
  
  if (!existing || existing.length === 0) {
    // Initialize with first 3 products
    const demoProductIds = DEMO_PRODUCTS.slice(0, 3).map(p => p.id)
    serverWishlistStorage.set(sessionId, demoProductIds)
  }
}

/**
 * Initialize demo cart with sample items (for demo purposes)
 */
export async function initializeDemoCartServer(storeSlug: string): Promise<void> {
  const sessionId = await getOrCreateSessionId(storeSlug, 'cart')
  const existing = serverCartStorage.get(sessionId)
  
  if (!existing || existing.length === 0) {
    // Initialize with first 2 products as sample cart items
    const demoCartItems: CartItem[] = DEMO_PRODUCTS.slice(0, 2).map(product => ({
      productId: product.id,
      quantity: 1,
      price: product.price,
      name: product.name,
      image: product.images[0] || '',
    }))
    serverCartStorage.set(sessionId, demoCartItems)
  }
}

