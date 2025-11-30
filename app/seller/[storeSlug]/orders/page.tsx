import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Eye } from 'lucide-react'
import { getDemoOrders } from '@/lib/demo-data'

export default async function SellerOrdersPage({
  params,
  searchParams,
}: {
  params: { storeSlug: string }
  searchParams: { status?: string; page?: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  const status = searchParams.status || 'all'
  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  // Fetch orders from demo data
  const { orders: allOrders, total: totalCount } = getDemoOrders({
    status: status !== 'all' ? status : undefined,
    limit: limit,
    offset: offset,
  })

  // Map to expected format
  const orders = allOrders.map(order => ({
    id: order.id,
    order_number: order.order_number,
    total_amount: order.total_amount,
    status: order.status,
    payment_status: order.payment_status,
    created_at: order.created_at,
    customer_id: order.customer_id || '',
  }))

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
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage and track all orders from your store
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <Link href={`/seller/${params.storeSlug}/orders?status=all`}>
          <Button variant={status === 'all' ? 'default' : 'outline'} size="sm">
            All
          </Button>
        </Link>
        <Link href={`/seller/${params.storeSlug}/orders?status=PENDING`}>
          <Button variant={status === 'PENDING' ? 'default' : 'outline'} size="sm">
            Pending
          </Button>
        </Link>
        <Link href={`/seller/${params.storeSlug}/orders?status=PROCESSING`}>
          <Button variant={status === 'PROCESSING' ? 'default' : 'outline'} size="sm">
            Processing
          </Button>
        </Link>
        <Link href={`/seller/${params.storeSlug}/orders?status=SHIPPED`}>
          <Button variant={status === 'SHIPPED' ? 'default' : 'outline'} size="sm">
            Shipped
          </Button>
        </Link>
        <Link href={`/seller/${params.storeSlug}/orders?status=DELIVERED`}>
          <Button variant={status === 'DELIVERED' ? 'default' : 'outline'} size="sm">
            Delivered
          </Button>
        </Link>
        <Link href={`/seller/${params.storeSlug}/orders?status=CANCELLED`}>
          <Button variant={status === 'CANCELLED' ? 'default' : 'outline'} size="sm">
            Cancelled
          </Button>
        </Link>
      </div>

      {/* Orders Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Orders ({totalCount})</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View and manage customer orders
          </CardDescription>
        </CardHeader>
        <CardContent>
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No orders found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order Number</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-medium dark:text-white">
                        #{order.order_number}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">
                        {new Date(order.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="font-medium dark:text-white">
                        ${Number(order.total_amount).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getPaymentStatusColor(order.payment_status)}>
                          {order.payment_status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Link href={`/seller/${params.storeSlug}/orders/${order.id}`}>
                          <Button variant="ghost" size="sm">
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </Button>
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {totalCount > limit && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Showing {offset + 1} to {Math.min(offset + limit, totalCount)} of {totalCount} orders
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/seller/${params.storeSlug}/orders?page=${page - 1}${status !== 'all' ? `&status=${status}` : ''}`}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                {offset + limit < totalCount && (
                  <Link href={`/seller/${params.storeSlug}/orders?page=${page + 1}${status !== 'all' ? `&status=${status}` : ''}`}>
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




