/**
 * Unified Storage Service
 * Bridges server-side (cookies) and client-side (localStorage) storage
 * Works for both SSR and client-side interactions
 */

import { DEMO_PRODUCTS } from '../demo-data'

export interface CartItem {
  productId: string
  quantity: number
  price: number
  name: string
  image: string
}

/**
 * Get cart items from unified storage (works on both server and client)
 */
export function getCartItemsUnified(storeSlug: string, sessionId?: string): CartItem[] {
  if (typeof window === 'undefined') {
    // Server-side: return empty array (will be populated by client hydration)
    return []
  }

  // Client-side: read from localStorage
  const effectiveSessionId = sessionId || getSessionFromCookie(storeSlug, 'cart')
  if (!effectiveSessionId) {
    return []
  }

  const key = `cart_items_${effectiveSessionId}`
  const stored = localStorage.getItem(key)
  return stored ? JSON.parse(stored) : []
}

/**
 * Save cart items to unified storage
 */
export function saveCartItemsUnified(storeSlug: string, items: CartItem[], sessionId?: string): void {
  if (typeof window === 'undefined') {
    return
  }

  const effectiveSessionId = sessionId || getOrCreateSessionId(storeSlug, 'cart')
  const key = `cart_items_${effectiveSessionId}`
  localStorage.setItem(key, JSON.stringify(items))
  
  // Set cookie for server-side compatibility
  setSessionCookie(storeSlug, 'cart', effectiveSessionId)
}

/**
 * Get wishlist items from unified storage
 */
export function getWishlistItemsUnified(storeSlug: string, sessionId?: string): string[] {
  if (typeof window === 'undefined') {
    return []
  }

  const effectiveSessionId = sessionId || getSessionFromCookie(storeSlug, 'wishlist')
  if (!effectiveSessionId) {
    return []
  }

  const key = `wishlist_items_${effectiveSessionId}`
  const stored = localStorage.getItem(key)
  return stored ? JSON.parse(stored) : []
}

/**
 * Save wishlist items to unified storage
 */
export function saveWishlistItemsUnified(storeSlug: string, productIds: string[], sessionId?: string): void {
  if (typeof window === 'undefined') {
    return
  }

  const effectiveSessionId = sessionId || getOrCreateSessionId(storeSlug, 'wishlist')
  const key = `wishlist_items_${effectiveSessionId}`
  localStorage.setItem(key, JSON.stringify(productIds))
  
  // Set cookie for server-side compatibility
  setSessionCookie(storeSlug, 'wishlist', effectiveSessionId)
}

/**
 * Get session ID from cookie or create new one
 */
export function getOrCreateSessionId(storeSlug: string, type: 'cart' | 'wishlist'): string {
  const cookieName = `${type}_session_${storeSlug}`
  const cookies = document.cookie.split(';')
  
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === cookieName && value) {
      return value
    }
  }
  
  // Create new session ID
  const sessionId = `demo-${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  setSessionCookie(storeSlug, type, sessionId)
  return sessionId
}

/**
 * Get session ID from cookie
 */
function getSessionFromCookie(storeSlug: string, type: 'cart' | 'wishlist'): string | null {
  const cookieName = `${type}_session_${storeSlug}`
  const cookies = document.cookie.split(';')
  
  for (const cookie of cookies) {
    const [name, value] = cookie.trim().split('=')
    if (name === cookieName && value) {
      return value
    }
  }
  
  return null
}

/**
 * Set session cookie
 */
function setSessionCookie(storeSlug: string, type: 'cart' | 'wishlist', sessionId: string): void {
  const cookieName = `${type}_session_${storeSlug}`
  const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString()
  document.cookie = `${cookieName}=${sessionId};expires=${expires};path=/;SameSite=Lax`
}

/**
 * Initialize demo data for a session (for first-time visitors)
 */
export function initializeDemoData(storeSlug: string, sessionId: string, type: 'cart' | 'wishlist'): void {
  if (typeof window === 'undefined') {
    return
  }

  if (type === 'wishlist') {
    // Initialize wishlist with first 3 products
    const demoProductIds = DEMO_PRODUCTS.slice(0, 3).map(p => p.id)
    saveWishlistItemsUnified(storeSlug, demoProductIds, sessionId)
  } else if (type === 'cart') {
    // Initialize cart with first 2 products as demo items
    const demoCartItems: CartItem[] = DEMO_PRODUCTS.slice(0, 2).map(product => ({
      productId: product.id,
      quantity: 1,
      price: product.price,
      name: product.name,
      image: product.images[0] || '',
    }))
    saveCartItemsUnified(storeSlug, demoCartItems, sessionId)
  }
}

