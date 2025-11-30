import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Plus, Edit } from 'lucide-react'
import { DeleteCategoryButton } from '@/components/delete-category-button'
import Image from 'next/image'
import { getDemoCategories, getDemoProducts } from '@/lib/demo-data'

export default async function SellerCategoriesPage({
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

  // Fetch categories from demo data
  const allCategories = getDemoCategories()
  const totalCount = allCategories.length
  const categories = allCategories.slice(offset, offset + limit)

  // Get all products to count by category
  const { products: allProducts } = getDemoProducts({})
  const productCountByCategory = new Map<string, number>()
  allProducts.forEach(product => {
    if (product.category_id) {
      productCountByCategory.set(product.category_id, (productCountByCategory.get(product.category_id) || 0) + 1)
    }
  })

  // Map categories with product counts
  const categoriesWithCounts = categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    image_url: category.image_url,
    created_at: category.created_at,
    productCount: productCountByCategory.get(category.id) || 0,
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Categories</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage product categories
          </p>
        </div>
        <Link href={`/seller/${params.storeSlug}/categories/new`}>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Add Category
          </Button>
        </Link>
      </div>

      {/* Categories Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Categories ({totalCount})</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View and manage your product categories
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categoriesWithCounts.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No categories found. Create your first category to get started.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Slug</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categoriesWithCounts.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        {category.image_url ? (
                          <div className="relative w-16 h-16">
                            <Image
                              src={category.image_url}
                              alt={category.name}
                              fill
                              className="object-cover rounded"
                              unoptimized={category.image_url.startsWith('http')}
                            />
                          </div>
                        ) : (
                          <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded flex items-center justify-center">
                            <span className="text-gray-400 text-xs">No image</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium dark:text-white">
                        {category.name}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">
                        {category.slug}
                      </TableCell>
                      <TableCell className="dark:text-gray-400 max-w-xs truncate">
                        {category.description || '—'}
                      </TableCell>
                      <TableCell className="dark:text-gray-400">
                        {category.productCount}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Link href={`/seller/${params.storeSlug}/categories/${category.id}`}>
                            <Button variant="ghost" size="sm">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                          <DeleteCategoryButton
                            storeSlug={params.storeSlug}
                            categoryId={category.id}
                            categoryName={category.name}
                            productCount={category.productCount}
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
                Showing {offset + 1} to {Math.min(offset + limit, totalCount)} of {totalCount} categories
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/seller/${params.storeSlug}/categories?page=${page - 1}`}>
                    <Button variant="outline" size="sm">Previous</Button>
                  </Link>
                )}
                {offset + limit < totalCount && (
                  <Link href={`/seller/${params.storeSlug}/categories?page=${page + 1}`}>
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




