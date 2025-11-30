/**
 * Client-Side Reviews Service
 * Uses demo data and localStorage for new reviews
 */

import { DEMO_REVIEWS, DEMO_CUSTOMERS, getDemoReviewsByProductId, getDemoCustomerById, type DemoReview } from '../demo-data'

// Storage key for new reviews (in addition to demo reviews)
function getReviewsStorageKey(productId: string): string {
  return `reviews_${productId}`
}

/**
 * Get all reviews for a product (demo + localStorage)
 */
export function getReviewsForProduct(productId: string): Array<{
  id: string
  rating: number
  title: string | null
  comment: string | null
  reply: string | null
  replyCreatedAt: string | null
  createdAt: string
  customer: {
    name: string
    email: string
  }
}> {
  // Get demo reviews
  const demoReviews = getDemoReviewsByProductId(productId)
  
  // Get additional reviews from localStorage
  let additionalReviews: DemoReview[] = []
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem(getReviewsStorageKey(productId))
    if (stored) {
      try {
        additionalReviews = JSON.parse(stored)
      } catch (e) {
        console.error('Error parsing stored reviews:', e)
      }
    }
  }
  
  // Combine and format reviews
  const allReviews = [...demoReviews, ...additionalReviews]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  
  return allReviews.map(review => {
    const customer = getDemoCustomerById(review.customer_id)
    const customerName = customer ? customer.name : review.customer_name || 'Anonymous'
    const customerEmail = customer ? customer.email : 'anonymous@example.com'
    
    return {
      id: review.id,
      rating: review.rating,
      title: null, // Demo reviews don't have titles
      comment: review.comment || null,
      reply: review.reply || null,
      replyCreatedAt: null,
      createdAt: review.created_at instanceof Date 
        ? review.created_at.toISOString() 
        : new Date(review.created_at).toISOString(),
      customer: {
        name: customerName,
        email: customerEmail,
      },
    }
  })
}

/**
 * Add a new review (stores in localStorage)
 */
export function addReview(
  productId: string,
  customerId: string,
  customerName: string,
  customerEmail: string,
  rating: number,
  comment: string
): { success: boolean, error?: string } {
  if (typeof window === 'undefined') {
    return { success: false, error: 'Client-side only' }
  }
  
  if (rating < 1 || rating > 5) {
    return { success: false, error: 'Rating must be between 1 and 5' }
  }
  
  if (!comment || comment.trim().length === 0) {
    return { success: false, error: 'Comment is required' }
  }
  
  // Get existing reviews from localStorage
  const key = getReviewsStorageKey(productId)
  let existingReviews: DemoReview[] = []
  const stored = localStorage.getItem(key)
  if (stored) {
    try {
      existingReviews = JSON.parse(stored)
    } catch (e) {
      console.error('Error parsing stored reviews:', e)
    }
  }
  
  // Create new review
  const newReview: DemoReview = {
    id: `rev-new-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    product_id: productId,
    customer_id: customerId,
    customer_name: customerName,
    rating,
    comment: comment.trim(),
    created_at: new Date(),
    reply: null,
  }
  
  // Add to localStorage
  existingReviews.push(newReview)
  localStorage.setItem(key, JSON.stringify(existingReviews))
  
  return { success: true }
}

/**
 * Get review statistics for a product
 */
export function getReviewStats(productId: string): {
  reviews: Array<{
    id: string
    rating: number
    title: string | null
    comment: string | null
    reply: string | null
    replyCreatedAt: string | null
    createdAt: string
    customer: {
      name: string
      email: string
    }
  }>
  averageRating: number
  totalReviews: number
  ratingCounts: { 5: number, 4: number, 3: number, 2: number, 1: number }
} {
  const reviews = getReviewsForProduct(productId)
  
  if (reviews.length === 0) {
    return {
      reviews: [],
      averageRating: 0,
      totalReviews: 0,
      ratingCounts: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    }
  }
  
  const averageRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  const ratingCounts = {
    5: reviews.filter(r => r.rating === 5).length,
    4: reviews.filter(r => r.rating === 4).length,
    3: reviews.filter(r => r.rating === 3).length,
    2: reviews.filter(r => r.rating === 2).length,
    1: reviews.filter(r => r.rating === 1).length,
  }
  
  return {
    reviews,
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews: reviews.length,
    ratingCounts,
  }
}

