import { getTenantBySlug } from '@/lib/tenant'
import { redirect, notFound } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProductForm } from '@/components/product-form'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { getDemoProductById, getDemoCategories } from '@/lib/demo-data'

export default async function EditProductPage({
  params,
}: {
  params: { storeSlug: string; productId: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  // Fetch product from demo data
  const product = getDemoProductById(params.productId)

  if (!product) {
    notFound()
  }

  // Fetch categories from demo data
  const allCategories = getDemoCategories()
  const categories = allCategories.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
  }))

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/seller/${params.storeSlug}/products`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Products
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Edit Product</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Update product information
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Product Details</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Update the product information below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductForm
            storeSlug={params.storeSlug}
            productId={params.productId}
            initialData={{
              id: product.id,
              name: product.name,
              description: product.description || null,
              price: product.price.toString(),
              compare_price: product.compare_price?.toString() || null,
              sku: product.sku || null,
              stock: product.stock,
              category_id: product.category_id || null,
              is_active: product.is_active,
              images: JSON.stringify(product.images || []),
              payment_methods: product.payment_methods || null,
              shipping_cost: product.shipping_cost?.toString() || null,
              free_shipping_threshold: product.free_shipping_threshold?.toString() || null,
            }}
            categories={categories}
          />
        </CardContent>
      </Card>
    </div>
  )
}


