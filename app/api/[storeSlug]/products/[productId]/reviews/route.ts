import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getCustomerSession } from '@/lib/utils/customer-session'
import { getDemoReviewsByProductId, getDemoCustomerById } from '@/lib/demo-data'
import { randomUUID } from 'crypto'

// In-memory storage for new reviews (demo mode)
const demoReviewStorage = new Map<string, any[]>()

// GET - Fetch reviews for a product
export async function GET(
  request: NextRequest,
  { params }: { params: { storeSlug: string; productId: string } }
) {
  try {
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Get reviews from demo data
    const demoReviews = getDemoReviewsByProductId(params.productId)
    
    // Get any additional reviews stored in memory (from POST requests)
    const additionalReviews = demoReviewStorage.get(params.productId) || []
    
    // Combine demo reviews with additional reviews
    const allReviews = [...demoReviews, ...additionalReviews]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    // Get customer information for each review
    const reviewsWithCustomers = allReviews.map(review => {
      const customer = getDemoCustomerById(review.customer_id)
      const customerName = customer ? customer.name : review.customer_name || 'Anonymous'
      const customerEmail = customer ? customer.email : 'anonymous@example.com'
      
      // Parse name into first and last name
      const nameParts = customerName.split(' ')
      const firstName = nameParts[0] || null
      const lastName = nameParts.slice(1).join(' ') || null

      return {
        id: review.id,
        rating: review.rating,
        title: null, // Demo reviews don't have titles
        comment: review.comment || null,
        reply: review.reply || null,
        replyCreatedAt: null, // Demo reviews don't track reply dates separately
        createdAt: new Date(review.created_at),
        customer: {
          name: customerName,
          email: customerEmail,
        },
      }
    })

    // Calculate average rating
    const avgRating = reviewsWithCustomers.length > 0
      ? reviewsWithCustomers.reduce((sum, r) => sum + r.rating, 0) / reviewsWithCustomers.length
      : 0

    // Count ratings by star
    const ratingCounts = {
      5: reviewsWithCustomers.filter(r => r.rating === 5).length,
      4: reviewsWithCustomers.filter(r => r.rating === 4).length,
      3: reviewsWithCustomers.filter(r => r.rating === 3).length,
      2: reviewsWithCustomers.filter(r => r.rating === 2).length,
      1: reviewsWithCustomers.filter(r => r.rating === 1).length,
    }

    return NextResponse.json({
      reviews: reviewsWithCustomers,
      averageRating: Math.round(avgRating * 10) / 10,
      totalReviews: reviewsWithCustomers.length,
      ratingCounts,
    })
  } catch (error: any) {
    console.error('Error fetching reviews:', error)
    return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 })
  }
}

// POST - Add a review (requires authentication)
export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string; productId: string } }
) {
  try {
    // Check authentication
    const customer = await getCustomerSession(params.storeSlug)
    if (!customer) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const body = await request.json()
    const { rating, title, comment } = body

    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5' }, { status: 400 })
    }

    // Check if product exists in demo data
    const { getDemoProductById } = await import('@/lib/demo-data')
    const product = getDemoProductById(params.productId)
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Get existing reviews for this product
    const existingReviews = demoReviewStorage.get(params.productId) || []
    const existingReview = existingReviews.find(r => r.customer_id === customer.id)

    if (existingReview) {
      // Update existing review
      existingReview.rating = rating
      existingReview.title = title || null
      existingReview.comment = comment || null
      
      return NextResponse.json({ 
        message: 'Review updated successfully',
        reviewId: existingReview.id,
      })
    } else {
      // Create new review
      const reviewId = randomUUID()
      const newReview = {
        id: reviewId,
        product_id: params.productId,
        customer_id: customer.id,
        customer_name: customer.firstName && customer.lastName 
          ? `${customer.firstName} ${customer.lastName}`
          : customer.firstName || customer.lastName || customer.email.split('@')[0],
        rating,
        title: title || null,
        comment: comment || null,
        reply: null,
        reply_created_at: null,
        created_at: new Date(),
      }
      
      existingReviews.push(newReview)
      demoReviewStorage.set(params.productId, existingReviews)

      return NextResponse.json({ 
        message: 'Review added successfully',
        reviewId,
      })
    }
  } catch (error: any) {
    console.error('Error adding review:', error)
    return NextResponse.json({ error: 'Failed to add review' }, { status: 500 })
  }
}

