'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { Trash2 } from 'lucide-react'

export function DeleteCategoryButton({
  storeSlug,
  categoryId,
  categoryName,
  productCount,
}: {
  storeSlug: string
  categoryId: string
  categoryName: string
  productCount: number
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleDelete = async () => {
    if (productCount > 0) {
      alert(`Cannot delete category "${categoryName}" because it has ${productCount} product(s). Please remove or reassign products first.`)
      return
    }

    if (!confirm(`Are you sure you want to delete "${categoryName}"? This action cannot be undone.`)) {
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`/api/seller/${storeSlug}/categories/${categoryId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete category')
      }

      router.refresh()
    } catch (error) {
      console.error('Error deleting category:', error)
      alert(error instanceof Error ? error.message : 'Failed to delete category')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleDelete}
      disabled={loading || productCount > 0}
      className="text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900 disabled:opacity-50"
      title={productCount > 0 ? `Cannot delete: ${productCount} product(s) in this category` : 'Delete category'}
    >
      <Trash2 className="h-4 w-4" />
    </Button>
  )
}




