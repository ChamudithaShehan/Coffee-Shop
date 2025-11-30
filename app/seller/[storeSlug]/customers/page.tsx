import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Eye } from 'lucide-react'
import { getDemoCustomers, getDemoOrders } from '@/lib/demo-data'

export default async function SellerCustomersPage({
  params,
  searchParams,
}: {
  params: { storeSlug: string }
  searchParams: { page?: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  const page = parseInt(searchParams.page || '1')
  const limit = 20
  const offset = (page - 1) * limit

  // Fetch customers from demo data
  const { customers: allCustomers, total: totalCount } = getDemoCustomers({
    limit: limit,
    offset: offset,
  })

  // Get all orders to count by customer
  const { orders: allOrders } = getDemoOrders({})
  const orderCountByCustomer = new Map<string, number>()
  allOrders.forEach(order => {
    if (order.customer_id) {
      orderCountByCustomer.set(order.customer_id, (orderCountByCustomer.get(order.customer_id) || 0) + 1)
    }
  })

  // Map customers with order counts
  const customersWithOrders = allCustomers.map((customer) => {
    const nameParts = customer.name.split(' ')
    return {
      id: customer.id,
      email: customer.email,
      first_name: nameParts[0] || null,
      last_name: nameParts.slice(1).join(' ') || null,
      phone: customer.phone,
      city: null,
      country: null,
      created_at: customer.created_at,
      orderCount: orderCountByCustomer.get(customer.id) || 0,
    }
  })

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Customers</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            View and manage your customers
          </p>
        </div>
      </div>

      {/* Customers Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Customers ({totalCount})</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View customer information and order history
          </CardDescription>
        </CardHeader>
        <CardContent>
          {customersWithOrders.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No customers found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customersWithOrders.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell className="font-medium dark:text-white">
                        {customer.first_name || customer.last_name
                          ? `${customer.first_name || ''} ${customer.last_name || ''}`.trim()
                          : 'N/A'}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">{customer.email}</TableCell>
                      <TableCell className="dark:text-gray-400">{customer.phone || 'N/A'}</TableCell>
                      <TableCell className="dark:text-gray-400">
                        {customer.city && customer.country
                          ? `${customer.city}, ${customer.country}`
                          : customer.city || customer.country || 'N/A'}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">{customer.orderCount}</TableCell>
                      <TableCell className="dark:text-gray-400">
                        {new Date(customer.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Link href={`/seller/${params.storeSlug}/customers/${customer.id}`}>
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
                Showing {offset + 1} to {Math.min(offset + limit, totalCount)} of {totalCount} customers
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/seller/${params.storeSlug}/customers?page=${page - 1}`}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                {offset + limit < totalCount && (
                  <Link href={`/seller/${params.storeSlug}/customers?page=${page + 1}`}>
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







