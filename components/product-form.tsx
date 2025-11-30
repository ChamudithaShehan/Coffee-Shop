'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

interface Category {
  id: string
  name: string
  slug: string
}

interface ProductFormData {
  name: string
  description: string
  price: string
  comparePrice: string
  sku: string
  stock: string
  categoryId: string
  isActive: boolean
  images: string[]
  paymentMethods: string[]
  shippingCost: string
  freeShippingThreshold: string
}

interface ProductFormProps {
  storeSlug: string
  productId?: string
  initialData?: {
    name: string
    description: string | null
    price: { toString(): string }
    compare_price: { toString(): string } | null
    sku: string | null
    stock: number
    category_id: string | null
    is_active: boolean
    images: string
    payment_methods: string | null
    shipping_cost: { toString(): string } | null
    free_shipping_threshold: { toString(): string } | null
  }
  categories: Category[]
}

export function ProductForm({ storeSlug, productId, initialData, categories }: ProductFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [formData, setFormData] = useState<ProductFormData>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price?.toString() || '',
    comparePrice: initialData?.compare_price?.toString() || '',
    sku: initialData?.sku || '',
    stock: initialData?.stock?.toString() || '0',
    categoryId: initialData?.category_id || '',
    isActive: initialData?.is_active ?? true,
    images: initialData?.images ? JSON.parse(initialData.images) : [],
    paymentMethods: initialData?.payment_methods 
      ? JSON.parse(initialData.payment_methods) 
      : ['CREDIT_CARD', 'COD'],
    shippingCost: initialData?.shipping_cost?.toString() || '0',
    freeShippingThreshold: initialData?.free_shipping_threshold?.toString() || '',
  })
  const [imageUrl, setImageUrl] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Validate required fields
      if (!formData.name || !formData.price || !formData.stock) {
        throw new Error('Name, price, and stock are required')
      }

      // Ensure images is always an array
      const imagesArray = Array.isArray(formData.images) ? formData.images : []

      const payload = {
        name: formData.name,
        description: formData.description || null,
        price: parseFloat(formData.price),
        comparePrice: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        sku: formData.sku || null,
        stock: parseInt(formData.stock),
        categoryId: formData.categoryId || null,
        isActive: Boolean(formData.isActive), // Ensure it's a boolean
        images: imagesArray,
        paymentMethods: formData.paymentMethods.length > 0 ? formData.paymentMethods : ['CREDIT_CARD', 'COD'],
        shippingCost: formData.shippingCost ? parseFloat(formData.shippingCost) : 0,
        freeShippingThreshold: formData.freeShippingThreshold ? parseFloat(formData.freeShippingThreshold) : null,
      }

      const url = productId
        ? `/api/seller/${storeSlug}/products/${productId}`
        : `/api/seller/${storeSlug}/products`
      const method = productId ? 'PATCH' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        // Show detailed validation errors if available
        if (data.details && Array.isArray(data.details)) {
          const errorMessages = data.details.map((err: any) => {
            const path = typeof err.path === 'string' ? err.path : (Array.isArray(err.path) ? err.path.join('.') : 'field')
            return `${path}: ${err.message}`
          }).join(', ')
          throw new Error(`Validation error: ${errorMessages}`)
        }
        throw new Error(data.error || 'Failed to save product')
      }

      router.push(`/seller/${storeSlug}/products`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleAddImage = () => {
    if (imageUrl.trim()) {
      setFormData({
        ...formData,
        images: [...formData.images, imageUrl.trim()],
      })
      setImageUrl('')
    }
  }

  const handleRemoveImage = (index: number) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index),
    })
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

      // Add uploaded image URL to images array
      setFormData({
        ...formData,
        images: [...formData.images, data.url],
      })
      setImageUrl('') // Clear URL input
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
        <Label htmlFor="name">Product Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          required
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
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

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="price">Price (LKR) *</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            required
            className="dark:bg-black dark:border-gray-800 dark:text-white"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="comparePrice">Compare Price (LKR)</Label>
          <Input
            id="comparePrice"
            type="number"
            step="0.01"
            min="0"
            value={formData.comparePrice}
            onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
            className="dark:bg-black dark:border-gray-800 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="sku">SKU</Label>
          <Input
            id="sku"
            value={formData.sku}
            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            className="dark:bg-black dark:border-gray-800 dark:text-white"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="stock">Stock *</Label>
          <Input
            id="stock"
            type="number"
            min="0"
            value={formData.stock}
            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
            required
            className="dark:bg-black dark:border-gray-800 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="shippingCost">Shipping Cost (LKR) *</Label>
          <Input
            id="shippingCost"
            type="number"
            step="0.01"
            min="0"
            value={formData.shippingCost}
            onChange={(e) => {
              const newShippingCost = e.target.value
              setFormData({ 
                ...formData, 
                shippingCost: newShippingCost,
                // Clear free shipping threshold if shipping cost is set to 0
                freeShippingThreshold: newShippingCost === '0' ? '' : formData.freeShippingThreshold
              })
            }}
            required
            className="dark:bg-black dark:border-gray-800 dark:text-white"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Enter 0 for free shipping, or the shipping cost amount
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="freeShippingThreshold">Free Shipping On Orders Over (LKR)</Label>
          <Input
            id="freeShippingThreshold"
            type="number"
            step="0.01"
            min="0"
            value={formData.freeShippingThreshold}
            onChange={(e) => setFormData({ ...formData, freeShippingThreshold: e.target.value })}
            className="dark:bg-black dark:border-gray-800 dark:text-white"
            disabled={formData.shippingCost === '0' || formData.shippingCost === ''}
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Leave empty if not applicable. Only shown when shipping cost is greater than 0.
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="categoryId">Category</Label>
        <select
          id="categoryId"
          value={formData.categoryId}
          onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
          className="w-full px-3 py-2 border rounded-md dark:bg-black dark:border-gray-800 dark:text-white"
        >
          <option value="">Select a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-2">
        <Label>Product Images</Label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              type="url"
              placeholder="Enter image URL or upload file"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddImage()
                }
              }}
              className="flex-1 dark:bg-black dark:border-gray-800 dark:text-white"
            />
            <Button type="button" onClick={handleAddImage} variant="outline" disabled={!imageUrl.trim()}>
              Add URL
            </Button>
            <div className="relative">
              <input
                type="file"
                id="productImageUpload"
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
            Add product images via URL or upload from your computer. Max file size: 32MB. Images are stored in cloud storage (ImgBB).
          </p>
          {formData.images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 mt-2">
              {formData.images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`Product image ${index + 1}`}
                    className="w-full h-32 object-cover rounded border dark:border-gray-800"
                    onError={(e) => {
                      e.currentTarget.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3EImage Error%3C/text%3E%3C/svg%3E'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    title="Remove image"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            id="isActive"
            checked={formData.isActive}
            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
            className="w-4 h-4"
          />
          <Label htmlFor="isActive" className="cursor-pointer">
            Product is active (visible to customers)
          </Label>
        </div>

        <div className="space-y-2">
          <Label>Payment Methods *</Label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            Select which payment methods are available for this product
          </p>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentCreditCard"
                checked={formData.paymentMethods.includes('CREDIT_CARD')}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData({
                      ...formData,
                      paymentMethods: [...formData.paymentMethods, 'CREDIT_CARD'],
                    })
                  } else {
                    setFormData({
                      ...formData,
                      paymentMethods: formData.paymentMethods.filter(m => m !== 'CREDIT_CARD'),
                    })
                  }
                }}
                className="w-4 h-4"
              />
              <Label htmlFor="paymentCreditCard" className="cursor-pointer">
                Credit Card Payment
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="paymentCOD"
                checked={formData.paymentMethods.includes('COD')}
                onChange={(e) => {
                  if (e.target.checked) {
                    setFormData({
                      ...formData,
                      paymentMethods: [...formData.paymentMethods, 'COD'],
                    })
                  } else {
                    setFormData({
                      ...formData,
                      paymentMethods: formData.paymentMethods.filter(m => m !== 'COD'),
                    })
                  }
                }}
                className="w-4 h-4"
              />
              <Label htmlFor="paymentCOD" className="cursor-pointer">
                Cash on Delivery (COD)
              </Label>
            </div>
            {formData.paymentMethods.length === 0 && (
              <p className="text-xs text-red-500 dark:text-red-400">
                At least one payment method must be selected
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : productId ? 'Update Product' : 'Create Product'}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push(`/seller/${storeSlug}/products`)}
        >
          Cancel
        </Button>
      </div>
    </form>
  )
}

