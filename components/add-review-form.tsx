'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Star, X } from 'lucide-react'
import { addReview } from '@/lib/demo-services/client-reviews'
import { getCustomerFromSession } from '@/lib/demo-services/client-auth'

interface AddReviewFormProps {
  storeSlug: string
  productId: string
  onSuccess: () => void
  onCancel: () => void
  primaryColor?: string
}

export function AddReviewForm({
  storeSlug,
  productId,
  onSuccess,
  onCancel,
  primaryColor = '#3b82f6',
}: AddReviewFormProps) {
  const [rating, setRating] = useState(0)
  const [hoveredRating, setHoveredRating] = useState(0)
  const [title, setTitle] = useState('')
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (rating === 0) {
      setError('Please select a rating')
      return
    }

    if (!comment || comment.trim().length === 0) {
      setError('Please write a review comment')
      return
    }

    setLoading(true)

    try {
      // Get customer session info
      const customerSession = getCustomerFromSession(storeSlug)
      
      if (!customerSession) {
        throw new Error('Please log in to submit a review')
      }

      // Use client-side reviews service
      const result = addReview(
        productId,
        customerSession.customerId,
        customerSession.name,
        customerSession.email,
          rating,
        comment.trim()
      )

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit review')
      }

      // Reset form
      setRating(0)
      setTitle('')
      setComment('')
      onSuccess()
    } catch (error: any) {
      setError(error.message || 'Failed to submit review. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="border-2 dark:bg-gray-900 dark:border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="dark:text-white">Write a Review</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onCancel}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          {/* Rating */}
          <div>
            <Label className="dark:text-gray-300 mb-2 block">Rating *</Label>
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= (hoveredRating || rating)
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                  {rating} {rating === 1 ? 'star' : 'stars'}
                </span>
              )}
            </div>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="review-title" className="dark:text-gray-300">
              Review Title (Optional)
            </Label>
            <Input
              id="review-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Summarize your experience"
              className="dark:bg-black dark:border-gray-800 dark:text-white"
              maxLength={100}
            />
          </div>

          {/* Comment */}
          <div>
            <Label htmlFor="review-comment" className="dark:text-gray-300">
              Your Review (Optional)
            </Label>
            <Textarea
              id="review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your thoughts about this product..."
              className="dark:bg-black dark:border-gray-800 dark:text-white min-h-[100px]"
              maxLength={1000}
            />
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {comment.length}/1000 characters
            </p>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              type="submit"
              disabled={loading || rating === 0}
              className="flex-1"
              style={{ backgroundColor: primaryColor, color: 'white' }}
            >
              {loading ? 'Submitting...' : 'Submit Review'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

