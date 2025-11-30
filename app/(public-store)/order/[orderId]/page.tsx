import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { CheckCircle, Clock, XCircle } from 'lucide-react'
import { StoreHeaderClient } from '@/components/store-header-client'
import { StoreFooter } from '@/components/store-footer'
import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { getDemoProductById } from '@/lib/demo-data'
import { getOrderById } from '@/lib/demo-services/client-orders'

export default async function OrderConfirmationPage({
  params,
}: {
  params: { orderId: string }
}) {
  const { tenant, storeSlug } = await getTenantFromRequest()

  if (!tenant || !storeSlug) {
    notFound()
  }

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  // Fetch order details from client-side orders service
  const order = getOrderById(storeSlug, params.orderId)

  if (!order) {
    notFound()
  }

  // Get order items with product details
  const orderItems = order.items.map(item => {
    const product = getDemoProductById(item.product_id)
    return {
      ...item,
      name: item.product_name,
      images: product?.images || [],
      sku: product?.sku || '',
    }
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'DELIVERED':
      case 'PAID':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'PROCESSING':
      case 'SHIPPED':
        return <Clock className="h-5 w-5 text-blue-500" />
      case 'CANCELLED':
      case 'FAILED':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'DELIVERED':
      case 'PAID':
        return 'bg-green-100 text-green-800'
      case 'PROCESSING':
      case 'SHIPPED':
        return 'bg-blue-100 text-blue-800'
      case 'CANCELLED':
      case 'FAILED':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-black dark:to-gray-900">
      <StoreHeaderClient 
        tenant={tenant} 
        storeSlug={storeSlug}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />

      {/* Order Confirmation Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
            <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Order Confirmed!</h1>
          <p className="text-gray-600 dark:text-gray-400">Thank you for your order. We&apos;ve received your order and will begin processing it shortly.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <Card className="dark:bg-black dark:border-gray-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Order #{order.order_number}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Placed on {new Date(order.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <Badge className={getStatusColor(order.status)}>
                    {getStatusIcon(order.status)}
                    <span className="ml-2">{order.status}</span>
                  </Badge>
                </div>

                {order.payment_method && (
                  <div className="mt-4 pt-4 border-t dark:border-gray-800">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Payment Method: <span className="font-semibold dark:text-white">{order.payment_method === 'PAYHERE' ? 'Credit Card (PayHere)' : 'Cash on Delivery'}</span>
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      Payment Status: <span className="font-semibold dark:text-white">{order.payment_status}</span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Order Items</h2>
                <div className="space-y-4">
                  {orderItems.map((item: any) => {
                    // Handle image parsing - can be JSON string, plain URL, or array
                    let images: string[] = []
                    if (item.images) {
                      if (typeof item.images === 'string') {
                        try {
                          const parsed = JSON.parse(item.images)
                          images = Array.isArray(parsed) ? parsed : [item.images]
                        } catch {
                          images = [item.images]
                        }
                      } else if (Array.isArray(item.images)) {
                        images = item.images
                      }
                    }
                    
                    return (
                      <div key={item.id} className="flex gap-4 pb-4 border-b dark:border-gray-800 last:border-0">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 flex-shrink-0" style={{ position: 'relative' }}>
                          {images[0] ? (
                            <Image
                              src={images[0]}
                              alt={item.name}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">
                              🎁
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-gray-900 dark:text-white">{item.name}</h3>
                          {item.sku && (
                            <p className="text-sm text-gray-500 dark:text-gray-400">SKU: {item.sku}</p>
                          )}
                          <p className="text-sm text-gray-500 dark:text-gray-400">Quantity: {item.quantity}</p>
                          <p className="text-lg font-semibold mt-2" style={{ color: primaryColor }}>
                            ${(Number(item.price) * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            {order.shipping_address && (
              <Card className="dark:bg-black dark:border-gray-800">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Shipping Address</h2>
                  <div className="text-gray-600 dark:text-gray-400">
                    <p className="font-semibold dark:text-white">{order.customer_name}</p>
                    <p>{order.shipping_address}</p>
                    <p>{order.shipping_city}, {order.shipping_postal_code}</p>
                    <p>{order.shipping_country}</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 dark:bg-black dark:border-gray-800">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Order Summary</h2>
                
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Subtotal</span>
                    <span className="font-semibold dark:text-white">${Number(order.subtotal).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Shipping</span>
                    <span className="font-semibold dark:text-white">
                      {Number(order.shipping_cost) === 0 ? (
                        <span className="text-green-600 dark:text-green-400">Free</span>
                      ) : (
                        `$${Number(order.shipping_cost).toFixed(2)}`
                      )}
                    </span>
                  </div>
                  <div className="border-t dark:border-gray-800 pt-4">
                    <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                      <span>Total</span>
                      <span style={{ color: primaryColor }}>${Number(order.total_amount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 mt-6">
                  <Link href={`/`}>
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full rounded-full hover:scale-105 transition-transform dark:border-gray-800 dark:text-white"
                      style={{ borderColor: primaryColor }}
                    >
                      Continue Shopping
                    </Button>
                  </Link>
                    <Link href={`/account/orders`}>
                      <Button
                        size="lg"
                        className="w-full rounded-full hover:scale-105 transition-transform font-semibold"
                        style={{ backgroundColor: primaryColor, color: 'white' }}
                      >
                        View My Orders
                      </Button>
                    </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <StoreFooter tenant={tenant} storeSlug={storeSlug} />
    </div>
  )
}

