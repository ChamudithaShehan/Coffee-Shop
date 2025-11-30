/**
 * Helper functions for cart operations with demo data
 */

'use server'

import { cookies } from 'next/headers'
import { getCartItemsWithDetails } from './cart'
import { getDemoProductById } from '../demo-data'

/**
 * Get cart items with full product details for a store
 */
export async function getCartItemsForStore(storeSlug: string): Promise<Array<{
  id: string
  productId: string
  quantity: number
  price: number
  name: string
  image: string
  product: any
}>> {
  const cookieStore = await cookies()
  let sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

  if (!sessionId) {
    return []
  }

  return getCartItemsWithDetails(sessionId)
}

