import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { UpdateOrderStatusForm } from '@/components/update-order-status-form'
import { getDemoOrderById, getDemoCustomerById, getDemoProductById } from '@/lib/demo-data'

export default async function OrderDetailPage({
  params,
}: {
  params: { storeSlug: string; orderId: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  // Fetch order from demo data
  const order = getDemoOrderById(params.orderId)

  if (!order) {
    redirect(`/seller/${params.storeSlug}/orders`)
  }

  // Fetch customer from demo data
  const customer = getDemoCustomerById(order.customer_id) || null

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
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'PROCESSING': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'SHIPPED': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'DELIVERED': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'CANCELLED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'FAILED': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'REFUNDED': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/seller/${params.storeSlug}/orders`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Orders
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Order #{order.order_number}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              {new Date(order.created_at).toLocaleString()}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge className={getStatusColor(order.status)}>
            {order.status}
          </Badge>
          <Badge className={getPaymentStatusColor(order.payment_status)}>
            {order.payment_status}
          </Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Order Details */}
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Order Number</p>
              <p className="font-medium dark:text-white">#{order.order_number}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
              <p className="font-medium dark:text-white">
                {new Date(order.created_at).toLocaleString()}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Payment Method</p>
              <p className="font-medium dark:text-white">{order.payment_method || 'N/A'}</p>
              {order.payment_method === 'CASH_ON_DELIVERY' && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Payment will be collected on delivery
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Payment Status</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={getPaymentStatusColor(order.payment_status)}>
                  {order.payment_status}
                </Badge>
                {order.payment_method === 'CASH_ON_DELIVERY' && order.payment_status === 'PENDING' && (
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    (Mark as PAID when payment is received)
                  </span>
                )}
              </div>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Subtotal</p>
              <p className="font-medium dark:text-white">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                  Number(order.subtotal)
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Tax</p>
              <p className="font-medium dark:text-white">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                  Number(order.tax)
                )}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Shipping</p>
              <p className="font-medium dark:text-white">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                  Number(order.shipping)
                )}
              </p>
            </div>
            <div className="pt-4 border-t dark:border-gray-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-2xl font-bold dark:text-white">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                  Number(order.total_amount)
                )}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Customer & Shipping */}
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Customer & Shipping</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {customer && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Customer</p>
                <p className="font-medium dark:text-white">
                  {customer.name}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{customer.email}</p>
                {customer.phone && (
                  <p className="text-sm text-gray-500 dark:text-gray-400">{customer.phone}</p>
                )}
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Shipping Address</p>
              <p className="font-medium dark:text-white">{order.shipping_name || 'N/A'}</p>
              {order.shipping_address && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{order.shipping_address}</p>
              )}
              {(order.shipping_city || order.shipping_country) && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {order.shipping_city}, {order.shipping_country}
                </p>
              )}
              {order.shipping_postal_code && (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {order.shipping_postal_code}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Items */}
      <Card className="dark:bg-black dark:border-gray-800">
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
                    <img
                      src={images[0]}
                      alt={item.product?.name || 'Product'}
                      className="w-16 h-16 object-cover rounded"
                    />
                  )}
                  <div className="flex-1">
                    <p className="font-medium dark:text-white">{item.product?.name || 'Product'}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium dark:text-white">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                        Number(item.price)
                      )}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Total: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                        Number(item.price) * item.quantity
                      )}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Update Status */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Update Order Status</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Change the order status to track fulfillment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <UpdateOrderStatusForm
            storeSlug={params.storeSlug}
            orderId={params.orderId}
            currentStatus={order.status}
            currentPaymentStatus={order.payment_status}
            paymentMethod={order.payment_method}
          />
        </CardContent>
      </Card>
    </div>
  )
}




