import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit, Eye } from 'lucide-react'
import { DeleteProductButton } from '@/components/delete-product-button'
import { getDemoProducts, getDemoCategories } from '@/lib/demo-data'

export default async function SellerProductsPage({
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

  // Fetch products from demo data
  const { products: allProducts, total: totalCount } = getDemoProducts({
    limit: limit,
    offset: offset,
    sort: 'newest',
  })

  // Get categories for lookup
  const categories = getDemoCategories()
  const categoryMap = new Map(categories.map(c => [c.id, c.name]))

  // Map products with category names
  const productsWithCategories = allProducts.map((product) => ({
    id: product.id,
    name: product.name,
    price: product.price,
    stock: product.stock,
    is_active: product.is_active,
    created_at: product.created_at,
    category_id: product.category_id,
    categoryName: product.category_id ? categoryMap.get(product.category_id) || null : null,
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Products</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage your store products
          </p>
        </div>
        <Link href={`/seller/${params.storeSlug}/products/new`}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      {/* Products Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Products ({totalCount})</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View and manage your product catalog
          </CardDescription>
        </CardHeader>
        <CardContent>
          {productsWithCategories.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No products found. Create your first product to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productsWithCategories.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium dark:text-white">
                        {product.name}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">
                        {product.categoryName || 'Uncategorized'}
                      </TableCell>
                      <TableCell className="font-medium dark:text-white">
                        ${Number(product.price).toFixed(2)}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">
                        {product.stock}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            product.is_active
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                          }
                        >
                          {product.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/${params.storeSlug}/product/${product.id}`} target="_blank">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                          <Link href={`/seller/${params.storeSlug}/products/${product.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <DeleteProductButton
                            storeSlug={params.storeSlug}
                            productId={product.id}
                            productName={product.name}
                          />
                        </div>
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
                Showing {offset + 1} to {Math.min(offset + limit, totalCount)} of {totalCount} products
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/seller/${params.storeSlug}/products?page=${page - 1}`}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                {offset + limit < totalCount && (
                  <Link href={`/seller/${params.storeSlug}/products?page=${page + 1}`}>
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




