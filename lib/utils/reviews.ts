'use server'

import type { TenantConfig } from '@/lib/tenant'
import { getProductRating as getProductRatingFromDemo } from '@/lib/demo-data'

/**
 * Get average rating for a single product
 */
export async function getProductRating(
  tenant: TenantConfig,
  productId: string
): Promise<{ averageRating: number; totalReviews: number }> {
  const rating = getProductRatingFromDemo(productId)
  return {
    averageRating: Math.round(rating.average * 10) / 10,
    totalReviews: rating.count,
  }
}

/**
 * Get ratings for multiple products efficiently
 */
export async function getProductRatings(
  tenant: TenantConfig,
  productIds: string[]
): Promise<Record<string, { averageRating: number; totalReviews: number }>> {
  const result: Record<string, { averageRating: number; totalReviews: number }> = {}
  
  productIds.forEach((productId) => {
    const rating = getProductRatingFromDemo(productId)
    result[productId] = {
      averageRating: Math.round(rating.average * 10) / 10,
      totalReviews: rating.count,
    }
  })
  
  return result
}

