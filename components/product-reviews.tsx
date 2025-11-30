'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Star, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react'
import { AddReviewForm } from './add-review-form'
import { getReviewStats } from '@/lib/demo-services/client-reviews'

interface Review {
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
}

interface ProductReviewsProps {
  storeSlug: string
  productId: string
  isLoggedIn: boolean
  primaryColor?: string
}

export function ProductReviews({
  storeSlug,
  productId,
  isLoggedIn,
  primaryColor = '#3b82f6',
}: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [averageRating, setAverageRating] = useState(0)
  const [totalReviews, setTotalReviews] = useState(0)
  const [ratingCounts, setRatingCounts] = useState({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })
  const [loading, setLoading] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [expandedReviews, setExpandedReviews] = useState<Set<string>>(new Set())

  const fetchReviews = () => {
    try {
      // Use client-side reviews service with demo data
      const stats = getReviewStats(productId)
      
      setReviews(stats.reviews || [])
      setAverageRating(stats.averageRating || 0)
      setTotalReviews(stats.totalReviews || 0)
      setRatingCounts(stats.ratingCounts || { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 })
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchReviews()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]) // Only depend on productId, not storeSlug

  const handleReviewAdded = () => {
    setShowAddForm(false)
    fetchReviews()
  }

  const toggleReview = (reviewId: string) => {
    setExpandedReviews(prev => {
      const newSet = new Set(prev)
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId)
      } else {
        newSet.add(reviewId)
      }
      return newSet
    })
  }

  const displayedReviews = showAll ? reviews : reviews.slice(0, 3)
  
  const MAX_PREVIEW_LENGTH = 150

  if (loading) {
    return (
      <Card className="mt-8 dark:bg-black dark:border-gray-800">
        <CardContent className="p-6">
          <p className="text-gray-600 dark:text-gray-400">Loading reviews...</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="mt-8 dark:bg-black dark:border-gray-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="dark:text-white flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Customer Reviews ({totalReviews})
          </CardTitle>
          {isLoggedIn && !showAddForm && (
            <Button
              onClick={() => setShowAddForm(true)}
              size="sm"
              style={{ backgroundColor: primaryColor, color: 'white' }}
            >
              Write a Review
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Rating Summary */}
        {totalReviews > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-gray-50 dark:bg-gray-900 rounded-lg">
            <div className="text-center">
              <div className="text-5xl font-bold dark:text-white mb-2">
                {averageRating.toFixed(1)}
              </div>
              <div className="flex items-center justify-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.round(averageRating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Based on {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
              </p>
            </div>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="flex items-center gap-2">
                  <div className="flex items-center gap-1 w-20">
                    <span className="text-sm font-medium dark:text-white">{star}</span>
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  </div>
                  <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-yellow-400 rounded-full"
                      style={{
                        width: `${totalReviews > 0 ? (ratingCounts[star as keyof typeof ratingCounts] / totalReviews) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400 w-8 text-right">
                    {ratingCounts[star as keyof typeof ratingCounts]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Add Review Form */}
        {showAddForm && isLoggedIn && (
          <AddReviewForm
            storeSlug={storeSlug}
            productId={productId}
            onSuccess={handleReviewAdded}
            onCancel={() => setShowAddForm(false)}
            primaryColor={primaryColor}
          />
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="h-12 w-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No reviews yet. Be the first to review this product!
            </p>
            {isLoggedIn && !showAddForm && (
              <Button
                onClick={() => setShowAddForm(true)}
                style={{ backgroundColor: primaryColor, color: 'white' }}
              >
                Write the First Review
              </Button>
            )}
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {displayedReviews.map((review) => {
                const isExpanded = expandedReviews.has(review.id)
                const comment = review.comment || ''
                const shouldTruncate = comment.length > MAX_PREVIEW_LENGTH
                const displayComment = isExpanded || !shouldTruncate 
                  ? comment 
                  : comment.substring(0, MAX_PREVIEW_LENGTH) + '...'
                const hasContent = review.title || review.comment

                return (
                  <div
                    key={review.id}
                    className="p-4 border rounded-lg dark:border-gray-800"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <p className="font-semibold dark:text-white">{review.customer.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(review.createdAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating
                                ? 'fill-yellow-400 text-yellow-400'
                                : 'text-gray-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    {hasContent && (
                      <div className="space-y-2">
                        {review.title && (
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {review.title}
                          </h4>
                        )}
                        {review.comment && (
                          <p className="text-gray-700 dark:text-gray-300">
                            {displayComment}
                          </p>
                        )}
                        {shouldTruncate && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleReview(review.id)}
                            className="p-0 h-auto text-xs text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                          >
                            {isExpanded ? (
                              <>
                                <ChevronUp className="h-3 w-3 mr-1" />
                                Show Less
                              </>
                            ) : (
                              <>
                                <ChevronDown className="h-3 w-3 mr-1" />
                                Read More
                              </>
                            )}
                          </Button>
                        )}
                        
                        {/* Store Reply */}
                        {review.reply && (
                          <div 
                            className="mt-4 ml-4 pl-4 border-l-2 p-4 rounded-lg"
                            style={{
                              borderColor: primaryColor,
                              backgroundColor: `${primaryColor}15`,
                            }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <Badge 
                                className="text-white text-xs"
                                style={{ backgroundColor: primaryColor }}
                              >
                                Store Reply
                              </Badge>
                              {review.replyCreatedAt && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {new Date(review.replyCreatedAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                              )}
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 text-sm">{review.reply}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {reviews.length > 3 && (
              <Button
                variant="outline"
                onClick={() => setShowAll(!showAll)}
                className="w-full"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="h-4 w-4 mr-2" />
                    Show Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 mr-2" />
                    Show All Reviews ({reviews.length})
                  </>
                )}
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

