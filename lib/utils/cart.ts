'use server'

import { getCartCountServer, getWishlistCountServer } from '@/lib/demo-services/server-cart'

/**
 * Get cart count from server-side service
 */
export async function getCartCount(storeSlug: string): Promise<number> {
  try {
    return await getCartCountServer(storeSlug)
  } catch (error: any) {
    console.error('Error getting cart count:', error)
    return 0
  }
}

/**
 * Get wishlist count from server-side service
 */
export async function getWishlistCount(storeSlug: string): Promise<number> {
  try {
    return await getWishlistCountServer(storeSlug)
  } catch (error: any) {
    console.error('Error getting wishlist count:', error)
    return 0
  }
}

