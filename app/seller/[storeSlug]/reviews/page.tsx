import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Eye, MessageSquare, Star } from 'lucide-react'
import { ReplyReviewButton } from '@/components/reply-review-button'
import { DEMO_REVIEWS } from '@/lib/demo-data'
import { getDemoProducts, getDemoCustomers, getDemoProductById, getDemoCustomerById } from '@/lib/demo-data'

export default async function SellerReviewsPage({
  params,
  searchParams,
}: {
  params: { storeSlug: string }
  searchParams: { page?: string; productId?: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  // Filter reviews
  let filteredReviews = [...DEMO_REVIEWS]
  if (searchParams.productId) {
    filteredReviews = filteredReviews.filter(r => r.product_id === searchParams.productId)
  }

  // Sort by created_at descending
  filteredReviews.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())

  const totalCount = filteredReviews.length
  const paginatedReviews = filteredReviews.slice(offset, offset + limit)

  // Get products and customers for display
  const { products: allProducts } = getDemoProducts({})
  const { customers } = getDemoCustomers({})
  const productMap = new Map(allProducts.map(p => [p.id, p]))
  const customerMap = new Map(customers.map(c => [c.id, c]))

  // Map reviews with product and customer info
  const reviews = paginatedReviews.map(review => {
    const product = productMap.get(review.product_id)
    const customer = customerMap.get(review.customer_id)
    const nameParts = (customer?.name || review.customer_name || '').split(' ')
    
    return {
      id: review.id,
      rating: review.rating,
      title: null,
      comment: review.comment,
      reply: review.reply || null,
      reply_created_at: review.reply ? new Date() : null,
      created_at: review.created_at,
      product_id: review.product_id,
      customer_id: review.customer_id,
      product_name: product?.name || 'Unknown Product',
      customer_email: customer?.email || '',
      first_name: nameParts[0] || null,
      last_name: nameParts.slice(1).join(' ') || null,
    }
  })

  const totalPages = Math.ceil(totalCount / limit)

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
    if (rating >= 3) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
    return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold dark:text-white">Product Reviews</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage and reply to customer reviews
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="dark:bg-black dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Reviews</p>
                <p className="text-2xl font-bold dark:text-white">{totalCount}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-black dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">With Replies</p>
                <p className="text-2xl font-bold dark:text-white">
                  {reviews.filter(r => r.reply).length}
                </p>
              </div>
              <MessageSquare className="h-8 w-8 text-green-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-black dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Pending Replies</p>
                <p className="text-2xl font-bold dark:text-white">
                  {reviews.filter(r => !r.reply).length}
                </p>
              </div>
              <MessageSquare className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-black dark:border-gray-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Rating</p>
                <p className="text-2xl font-bold dark:text-white">
                  {reviews.length > 0 
                    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
                    : '0.0'}
                </p>
              </div>
              <Star className="h-8 w-8 text-yellow-400 fill-yellow-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reviews Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400">No reviews found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-6 border rounded-lg dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Link 
                          href={`/seller/${params.storeSlug}/products/${review.product_id}`}
                          className="font-semibold text-gray-900 dark:text-white hover:underline"
                        >
                          {review.product_name}
                        </Link>
                        <Badge className={getRatingColor(review.rating)}>
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          {review.rating}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                        <span>
                          {review.first_name && review.last_name
                            ? `${review.first_name} ${review.last_name}`
                            : review.first_name || review.last_name || review.customer_email.split('@')[0]}
                        </span>
                        <span>•</span>
                        <span>{new Date(review.created_at).toLocaleDateString()}</span>
                      </div>
                      {review.title && (
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                          {review.title}
                        </h4>
                      )}
                      {review.comment && (
                        <p className="text-gray-700 dark:text-gray-300 mb-4">
                          {review.comment}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Reply Section */}
                  {review.reply ? (
                    <div className="ml-4 pl-4 border-l-2 border-blue-500 dark:border-blue-400 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-blue-500 text-white">Store Reply</Badge>
                        {review.reply_created_at && (
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {new Date(review.reply_created_at).toLocaleDateString()}
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700 dark:text-gray-300">{review.reply}</p>
                    </div>
                  ) : (
                    <div className="ml-4">
                      <ReplyReviewButton
                        storeSlug={params.storeSlug}
                        reviewId={review.id}
                        productName={review.product_name}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Page {page} of {totalPages}
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/seller/${params.storeSlug}/reviews?page=${page - 1}${searchParams.productId ? `&productId=${searchParams.productId}` : ''}`}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                {page < totalPages && (
                  <Link href={`/seller/${params.storeSlug}/reviews?page=${page + 1}${searchParams.productId ? `&productId=${searchParams.productId}` : ''}`}>
                    <Button variant="outline" size="sm">Next</Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

