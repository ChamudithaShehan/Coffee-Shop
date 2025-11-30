import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ProductForm } from '@/components/product-form'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { getDemoCategories } from '@/lib/demo-data'

export default async function NewProductPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">New Product</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Add a new product to your store
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Product Details</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Fill in the information below to create a new product
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProductForm storeSlug={params.storeSlug} categories={categories} />
        </CardContent>
      </Card>
    </div>
  )
}




