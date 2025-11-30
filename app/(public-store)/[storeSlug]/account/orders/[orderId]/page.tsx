import { getTenantBySlug } from '@/lib/tenant'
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
import { getDemoOrderById, getDemoProductById } from '@/lib/demo-data'

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: { storeSlug: string; orderId: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)

  if (!tenant) {
    notFound()
  }

  // Check authentication (mocked for demo)
  const customer = await getCustomerSession(params.storeSlug)

  if (!customer) {
    redirect(`/${params.storeSlug}/account/login`)
  }

  // Fetch order from demo data
  const order = getDemoOrderById(params.orderId)

  if (!order) {
    notFound()
  }

  // Verify customer owns this order (mocked for demo)
  if (order.customer_id !== customer.id) {
    notFound()
  }

  const cartCount = await getCartCount(params.storeSlug)
  const wishlistCount = await getWishlistCount(params.storeSlug)

  // Fetch product details for each item from demo data
  const itemsWithProducts = order.items.map((item) => {
    const product = getDemoProductById(item.product_id)
      return {
      id: item.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
      product: product ? {
        id: product.id,
        name: product.name,
        images: JSON.stringify(product.images || []),
      } : null,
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
        storeSlug={params.storeSlug}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="mb-6">
          <Link href={`/${params.storeSlug}/account/orders`}>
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
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'LKR',
                  }).format(Number(order.subtotal))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Tax</span>
                <span className="font-medium dark:text-white">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'LKR',
                  }).format(Number(order.tax))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                <span className="font-medium dark:text-white">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'LKR',
                  }).format(Number(order.shipping))}
                </span>
              </div>
              <div className="pt-4 border-t dark:border-gray-800">
                <div className="flex justify-between">
                  <span className="text-lg font-semibold dark:text-white">Total</span>
                  <span className="text-lg font-bold dark:text-white">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'LKR',
                    }).format(Number(order.total_amount))}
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
                <p className="font-medium dark:text-white">{order.shipping_name || 'N/A'}</p>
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
              {itemsWithProducts.map((item) => {
                const images = item.product?.images ? JSON.parse(item.product.images) : []
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 p-4 border rounded-lg dark:border-gray-800"
                  >
                    {images[0] && (
                      <div className="relative w-20 h-20 flex-shrink-0">
                        <Image
                          src={images[0]}
                          alt={item.product?.name || 'Product'}
                          fill
                          className="object-cover rounded"
                        />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-medium dark:text-white">{item.product?.name || 'Product'}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium dark:text-white">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'LKR',
                        }).format(Number(item.price))}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Total: {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'LKR',
                        }).format(Number(item.price) * item.quantity)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      <StoreFooter tenant={tenant} storeSlug={params.storeSlug} />
    </div>
  )
}




