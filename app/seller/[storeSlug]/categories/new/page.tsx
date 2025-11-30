import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CategoryForm } from '@/components/category-form'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'

export default async function NewCategoryPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href={`/seller/${params.storeSlug}/categories`}>
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Categories
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">New Category</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Add a new category to organize your products
          </p>
        </div>
      </div>

      {/* Form */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Category Details</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Fill in the information below to create a new category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CategoryForm storeSlug={params.storeSlug} />
        </CardContent>
      </Card>
    </div>
  )
}




