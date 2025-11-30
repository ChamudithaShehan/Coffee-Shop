/**
 * Client-Side Cart Service
 * Uses localStorage to persist cart data
 * Syncs with cookies for server-side compatibility
 */

import { DEMO_PRODUCTS } from '../demo-data'
import { getCartItemsUnified, saveCartItemsUnified } from './unified-storage'

export interface CartItem {
  productId: string
  quantity: number
  price: number
  name: string
  image: string
}

/**
 * Get cart items from unified storage
 * Uses the session ID from cookie to ensure consistency
 */
function getCartStorage(storeSlug: string): CartItem[] {
  // Get session ID from cookie first
  const cookieName = `cart_session_${storeSlug}`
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
  return getCartItemsUnified(storeSlug, sessionId || undefined)
}

/**
 * Save cart items to unified storage
 * Uses the session ID from cookie to ensure consistency
 */
function saveCartStorage(storeSlug: string, items: CartItem[]): void {
  // Get session ID from cookie first
  const cookieName = `cart_session_${storeSlug}`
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
  saveCartItemsUnified(storeSlug, items, sessionId || undefined)
}

/**
 * Get cart items
 */
export function getCartItems(storeSlug: string): CartItem[] {
  return getCartStorage(storeSlug)
}

/**
 * Add item to cart
 */
export function addToCart(storeSlug: string, productId: string, quantity: number = 1): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  if (product.stock < quantity) {
    return { success: false, error: 'Insufficient stock' }
  }

  const items = getCartStorage(storeSlug)
  const existingItem = items.find(item => item.productId === productId)

  if (existingItem) {
    // Update quantity
    const newQuantity = existingItem.quantity + quantity
    if (product.stock < newQuantity) {
      return { success: false, error: 'Insufficient stock' }
    }
    existingItem.quantity = newQuantity
  } else {
    // Add new item
    items.push({
      productId: product.id,
      quantity,
      price: product.price,
      name: product.name,
      image: product.images[0] || '',
    })
  }

  saveCartStorage(storeSlug, items)
  return { success: true }
}

/**
 * Update cart item quantity
 */
export function updateCartItem(storeSlug: string, productId: string, quantity: number): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  if (quantity <= 0) {
    return removeFromCart(storeSlug, productId)
  }

  if (product.stock < quantity) {
    return { success: false, error: 'Insufficient stock' }
  }

  const items = getCartStorage(storeSlug)
  const item = items.find(item => item.productId === productId)

  if (!item) {
    return { success: false, error: 'Item not in cart' }
  }

  item.quantity = quantity
  saveCartStorage(storeSlug, items)
  return { success: true }
}

/**
 * Remove item from cart
 */
export function removeFromCart(storeSlug: string, productId: string): { success: boolean } {
  const items = getCartStorage(storeSlug)
  const filtered = items.filter(item => item.productId !== productId)
  saveCartStorage(storeSlug, filtered)
  return { success: true }
}

/**
 * Clear cart
 */
export function clearCart(storeSlug: string): void {
  if (typeof window === 'undefined') {
    return
  }

  const sessionId = getSession(storeSlug, 'cart')
  if (sessionId) {
    const key = `cart_items_${sessionId}`
    localStorage.removeItem(key)
  }
}

/**
 * Get cart count (total items)
 */
export function getCartCount(storeSlug: string): number {
  const items = getCartStorage(storeSlug)
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Get cart total
 */
export function getCartTotal(storeSlug: string): number {
  const items = getCartStorage(storeSlug)
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
}

/**
 * Get cart items with full product details
 */
export function getCartItemsWithDetails(storeSlug: string): Array<CartItem & { product: any }> {
  const items = getCartStorage(storeSlug)
  return items.map(item => {
    const product = DEMO_PRODUCTS.find(p => p.id === item.productId)
    return {
      ...item,
      product: product || null,
    }
  }).filter(item => item.product !== null)
}

