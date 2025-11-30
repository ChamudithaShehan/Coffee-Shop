'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

interface CategoryFormData {
  name: string
  slug: string
  description: string
  imageUrl: string
}

interface CategoryFormProps {
  storeSlug: string
  categoryId?: string
  initialData?: {
    name: string
    slug: string
    description: string | null
    image_url: string | null
  }
}

export function CategoryForm({ storeSlug, categoryId, initialData }: CategoryFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formData, setFormData] = useState<CategoryFormData>({
    name: initialData?.name || '',
    slug: initialData?.slug || '',
    description: initialData?.description || '',
    imageUrl: initialData?.image_url || '',
  })

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: formData.slug || name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Validate required fields
      if (!formData.name || !formData.slug) {
        throw new Error('Name and slug are required')
      }

      // Validate slug format
      if (!/^[a-z0-9-]+$/.test(formData.slug)) {
        throw new Error('Slug can only contain lowercase letters, numbers, and hyphens')
      }

      const payload = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description || null,
        imageUrl: formData.imageUrl || null,
      }

      const url = categoryId
        ? `/api/seller/${storeSlug}/categories/${categoryId}`
        : `/api/seller/${storeSlug}/categories`
      const method = categoryId ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save category')
      }

      router.push(`/seller/${storeSlug}/categories`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleFileUpload = async (file: File) => {
    setUploadingImage(true)
    setError(null)

    try {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
      if (!allowedTypes.includes(file.type)) {
        throw new Error('Invalid file type. Only images are allowed (JPEG, PNG, GIF, WebP, SVG)')
      }

      // Validate file size (max 32MB for ImgBB free tier)
      const maxSize = 32 * 1024 * 1024 // 32MB
      if (file.size > maxSize) {
        throw new Error('File size too large. Maximum size is 32MB')
      }

      const uploadFormData = new FormData()
      uploadFormData.append('file', file)

      const response = await fetch(`/api/seller/${storeSlug}/upload`, {
        method: 'POST',
        body: uploadFormData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image')
      }

      // Update form data with uploaded image URL
      setFormData({
        ...formData,
        imageUrl: data.url,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image')
    } finally {
      setUploadingImage(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800 dark:bg-red-900 dark:border-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Category Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => handleNameChange(e.target.value)}
          required
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="slug">Slug *</Label>
        <Input
          id="slug"
          value={formData.slug}
          onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') })}
          required
          pattern="[a-z0-9-]+"
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          URL-friendly identifier (lowercase letters, numbers, and hyphens only)
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          rows={4}
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="imageUrl">Category Image</Label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              id="imageUrl"
              type="url"
              value={formData.imageUrl}
              onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              placeholder="https://example.com/image.jpg or upload file"
              className="flex-1 dark:bg-black dark:border-gray-800 dark:text-white"
            />
            <div className="relative">
              <input
                type="file"
                id="categoryImageUpload"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleFileUpload(file)
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploadingImage}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingImage}
                className="whitespace-nowrap"
              >
                {uploadingImage ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Recommended size: Square images (e.g., 200x200px or 400x400px) work best. Max file size: 32MB. Images are stored in cloud storage (ImgBB).
          </p>
          {formData.imageUrl && (
            <div className="mt-2">
              <div className="inline-block border-2 border-dashed border-gray-300 dark:border-gray-700 p-2 rounded">
                <img
                  src={formData.imageUrl}
                  alt="Category preview"
                  className="w-32 h-32 object-cover rounded"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : categoryId ? 'Update Category' : 'Create Category'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/seller/${storeSlug}/categories`)}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}

