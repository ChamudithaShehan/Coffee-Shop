import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft } from 'lucide-react'
import { getDemoCustomerById, getDemoOrders } from '@/lib/demo-data'

export default async function CustomerDetailPage({
  params,
}: {
  params: { storeSlug: string; customerId: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  // Fetch customer from demo data
  const customer = getDemoCustomerById(params.customerId)

  if (!customer) {
    redirect(`/seller/${params.storeSlug}/customers`)
  }

  // Fetch orders from demo data
  const { orders: allOrders } = getDemoOrders({})
  const orders = allOrders
    .filter(order => order.customer_id === params.customerId)
    .map(order => ({
      id: order.id,
      order_number: order.order_number,
      total_amount: order.total_amount,
      status: order.status,
      payment_status: order.payment_status,
      created_at: order.created_at,
    }))
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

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

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href={`/seller/${params.storeSlug}/customers`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Customers
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {customer.name || 'Customer'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">{customer.email}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Customer Details */}
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Customer Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
              <p className="font-medium dark:text-white">{customer.email}</p>
            </div>
            {customer.phone && (
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Phone</p>
                <p className="font-medium dark:text-white">{customer.phone}</p>
              </div>
            )}
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Member Since</p>
              <p className="font-medium dark:text-white">
                {new Date(customer.created_at).toLocaleDateString()}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Order Statistics */}
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Order Statistics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Orders</p>
              <p className="text-2xl font-bold dark:text-white">{orders.length}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Spent</p>
              <p className="text-2xl font-bold dark:text-white">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                  orders.reduce((sum, order) => sum + Number(order.total_amount), 0)
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order History */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Order History</CardTitle>
          <CardDescription className="dark:text-gray-400">
            All orders placed by this customer
          </CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No orders found
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-800"
                >
                  <div>
                    <p className="font-medium dark:text-white">Order #{order.order_number}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(order.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-medium dark:text-white">
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(
                          Number(order.total_amount)
                        )}
                      </p>
                      <div className="flex gap-2 mt-1">
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                        <Badge
                          className={
                            order.payment_status === 'PAID'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }
                        >
                          {order.payment_status}
                        </Badge>
                      </div>
                    </div>
                    <Link href={`/seller/${params.storeSlug}/orders/${order.id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}







