/**
 * In-Memory Cart Service
 * Stores cart data in memory (session-based)
 */

import { DEMO_PRODUCTS } from '../demo-data'

export interface CartItem {
  productId: string
  quantity: number
  price: number
  name: string
  image: string
}

// In-memory storage: sessionId -> cart items
const cartStorage = new Map<string, CartItem[]>()

/**
 * Get cart items for a session
 */
export function getCartItems(sessionId: string): CartItem[] {
  return cartStorage.get(sessionId) || []
}

/**
 * Add item to cart
 */
export function addToCart(sessionId: string, productId: string, quantity: number = 1): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  if (product.stock < quantity) {
    return { success: false, error: 'Insufficient stock' }
  }

  const items = getCartItems(sessionId)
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

  cartStorage.set(sessionId, items)
  return { success: true }
}

/**
 * Update cart item quantity
 */
export function updateCartItem(sessionId: string, productId: string, quantity: number): { success: boolean, error?: string } {
  const product = DEMO_PRODUCTS.find(p => p.id === productId)
  
  if (!product) {
    return { success: false, error: 'Product not found' }
  }

  if (quantity <= 0) {
    return removeFromCart(sessionId, productId)
  }

  if (product.stock < quantity) {
    return { success: false, error: 'Insufficient stock' }
  }

  const items = getCartItems(sessionId)
  const item = items.find(item => item.productId === productId)

  if (!item) {
    return { success: false, error: 'Item not in cart' }
  }

  item.quantity = quantity
  cartStorage.set(sessionId, items)
  return { success: true }
}

/**
 * Remove item from cart
 */
export function removeFromCart(sessionId: string, productId: string): { success: boolean } {
  const items = getCartItems(sessionId)
  const filtered = items.filter(item => item.productId !== productId)
  cartStorage.set(sessionId, filtered)
  return { success: true }
}

/**
 * Clear cart
 */
export function clearCart(sessionId: string): void {
  cartStorage.delete(sessionId)
}

/**
 * Get cart count (total items)
 */
export function getCartCount(sessionId: string): number {
  const items = getCartItems(sessionId)
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

/**
 * Get cart total
 */
export function getCartTotal(sessionId: string): number {
  const items = getCartItems(sessionId)
  return items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
}

/**
 * Get cart items with full product details
 */
export function getCartItemsWithDetails(sessionId: string): Array<CartItem & { product: any }> {
  const items = getCartItems(sessionId)
  return items.map(item => {
    const product = DEMO_PRODUCTS.find(p => p.id === item.productId)
    return {
      ...item,
      product: product || null,
    }
  }).filter(item => item.product !== null)
}

