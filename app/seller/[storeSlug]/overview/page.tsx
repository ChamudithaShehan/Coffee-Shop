import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingCart, Package, Users, DollarSign } from 'lucide-react'
import { getDemoOrders, getDemoProducts, getDemoCustomers } from '@/lib/demo-data'

export default async function SellerOverviewPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  // Fetch statistics from demo data
  const { total: ordersCount, orders: allOrders } = getDemoOrders()
  const { total: productsCount } = getDemoProducts()
  const { total: customersCount } = getDemoCustomers()
  
  // Calculate revenue from paid orders
  const paidOrders = allOrders.filter(o => o.payment_status === 'PAID')
  const revenue = paidOrders.reduce((sum, order) => sum + order.total_amount, 0)

  // Fetch recent orders
  const recentOrders = allOrders.slice(0, 5).map(order => ({
    id: order.id,
    order_number: order.order_number,
    total_amount: { toString: () => order.total_amount.toString() },
    status: order.status,
    payment_status: order.payment_status,
    created_at: order.created_at,
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Welcome to {tenant.businessName || tenant.storeName} seller dashboard
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Orders
            </CardTitle>
            <ShoppingCart className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{ordersCount}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              All time orders
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Products
            </CardTitle>
            <Package className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{productsCount}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Active products
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Customers
            </CardTitle>
            <Users className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{customersCount}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total customers
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Revenue
            </CardTitle>
            <DollarSign className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(revenue)}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Total revenue
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Recent Orders</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Latest 5 orders from your store
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No orders yet
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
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
                  <div className="text-right">
                    <p className="font-medium dark:text-white">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
                        parseFloat(order.total_amount.toString())
                      )}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {order.status} • {order.payment_status}
                    </p>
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







