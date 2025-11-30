import { notFound, redirect } from 'next/navigation'
import { getCustomerSession } from '@/lib/utils/customer-session'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Package, MapPin, CreditCard } from 'lucide-react'
import { StoreHeaderClient } from '@/components/store-header-client'
import { StoreFooter } from '@/components/store-footer'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { getDemoProductById } from '@/lib/demo-data'
import { getOrderById } from '@/lib/demo-services/client-orders'

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: { orderId: string }
}) {
  const { tenant, storeSlug } = await getTenantFromRequest()

  if (!tenant || !storeSlug) {
    notFound()
  }

  // Check authentication
  const customer = await getCustomerSession(storeSlug)

  if (!customer) {
    redirect(`/account/login`)
  }

  // Fetch order from client-side orders service
  const order = getOrderById(storeSlug, params.orderId)

  if (!order) {
    notFound()
  }

  // Verify customer owns this order (or order has no customer_id for demo)
  if (order.customer_id && order.customer_id !== customer.id) {
    notFound()
  }

  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  // Order items are already in the order object
  const orderItems = order.items || []
  
  // Get product details for each item from demo data
  const itemsWithProducts = orderItems.map(item => {
    const product = getDemoProductById(item.product_id)
    return {
      ...item,
      product: product || null,
      name: item.product_name,
      images: product?.images || [],
      sku: product?.sku || '',
      }
    })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'SHIPPED':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'DELIVERED':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'FAILED':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'REFUNDED':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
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
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Link href={`/account/orders`}>
            <Button variant="ghost" size="sm" className="mb-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Order #{order.order_number}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Placed on {new Date(order.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Status:</span>
                <Badge className={getStatusColor(order.status)}>
                  {order.status}
                </Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Payment:</span>
                <Badge className={getPaymentStatusColor(order.payment_status)}>
                  {order.payment_status}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Order Summary */}
          <Card className="dark:bg-black dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="font-medium dark:text-white">
                  ${Number(order.subtotal).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                <span className="font-medium dark:text-white">
                  ${Number(order.shipping_cost || 0).toFixed(2)}
                </span>
              </div>
              <div className="pt-4 border-t dark:border-gray-800">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold dark:text-white">Total</span>
                  <span className="text-lg font-bold dark:text-white">
                    ${Number(order.total_amount).toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shipping & Payment */}
          <Card className="dark:bg-black dark:border-gray-800">
            <CardHeader>
              <CardTitle className="dark:text-white flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Shipping & Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Shipping Address</p>
                <p className="font-medium dark:text-white">{order.customer_name || 'N/A'}</p>
                {order.shipping_address && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">{order.shipping_address}</p>
                )}
                {(order.shipping_city || order.shipping_country) && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.shipping_city}, {order.shipping_country}
                  </p>
                )}
                {order.shipping_postal_code && (
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {order.shipping_postal_code}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">Payment Method</p>
                <p className="font-medium dark:text-white">{order.payment_method || 'N/A'}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Items */}
        <Card className="mt-6 dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Order Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {itemsWithProducts.map((item: any) => {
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
                } else if (item.product?.images) {
                  if (typeof item.product.images === 'string') {
                    try {
                      const parsed = JSON.parse(item.product.images)
                      images = Array.isArray(parsed) ? parsed : [item.product.images]
                    } catch {
                      images = [item.product.images]
                    }
                  } else if (Array.isArray(item.product.images)) {
                    images = item.product.images
                  }
                }
                
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border rounded-lg dark:border-gray-800"
                  >
                    {images[0] && (
                      <div className="relative w-20 h-20 flex-shrink-0">
                        <Image
                          src={images[0]}
                          alt={item.name || item.product?.name || 'Product'}
                          fill
                          className="object-cover rounded"
                          unoptimized
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-medium dark:text-white">{item.name || item.product?.name || 'Product'}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium dark:text-white">
                        ${Number(item.price).toFixed(2)}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Total: ${(Number(item.price) * item.quantity).toFixed(2)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <StoreFooter tenant={tenant} storeSlug={storeSlug} />
    </div>
  )
}

