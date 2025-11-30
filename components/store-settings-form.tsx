'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useRouter } from 'next/navigation'

interface StoreSettingsFormProps {
  storeSlug: string
  initialData: {
    heroTitle: string | null
    heroSubtitle: string | null
    primaryColor: string
    logoUrl: string | null
    heroImageUrl: string | null
  }
}

export function StoreSettingsForm({ storeSlug, initialData }: StoreSettingsFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [uploadingHero, setUploadingHero] = useState(false)
  const [formData, setFormData] = useState({
    heroTitle: initialData.heroTitle || '',
    heroSubtitle: initialData.heroSubtitle || '',
    primaryColor: initialData.primaryColor || '#3b82f6',
    logoUrl: initialData.logoUrl || '',
    heroImageUrl: initialData.heroImageUrl || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      // Validate color format
      if (!/^#[0-9A-Fa-f]{6}$/.test(formData.primaryColor)) {
        throw new Error('Primary color must be a valid hex color (e.g., #3b82f6)')
      }

      // Validate URLs if provided
      if (formData.logoUrl && !isValidUrl(formData.logoUrl)) {
        throw new Error('Logo URL must be a valid URL')
      }
      if (formData.heroImageUrl && !isValidUrl(formData.heroImageUrl)) {
        throw new Error('Hero Image URL must be a valid URL')
      }

      const payload = {
        heroTitle: formData.heroTitle || null,
        heroSubtitle: formData.heroSubtitle || null,
        primaryColor: formData.primaryColor,
        logoUrl: formData.logoUrl || null,
        heroImageUrl: formData.heroImageUrl || null,
      }

      const response = await fetch(`/api/seller/${storeSlug}/store-settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update store settings')
      }

      setSuccess(true)
      router.refresh()
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const isValidUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  const handleFileUpload = async (file: File, type: 'logo' | 'hero') => {
    const setUploading = type === 'logo' ? setUploadingLogo : setUploadingHero
    
    setUploading(true)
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
      if (type === 'logo') {
        setFormData({ ...formData, logoUrl: data.url })
      } else {
        setFormData({ ...formData, heroImageUrl: data.url })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload image')
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md text-red-800 dark:bg-red-900 dark:border-red-800 dark:text-red-200">
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-md text-green-800 dark:bg-green-900 dark:border-green-800 dark:text-green-200">
          Store settings updated successfully!
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="primaryColor">Primary Color *</Label>
        <div className="flex gap-2">
          <Input
            id="primaryColor"
            type="color"
            value={formData.primaryColor}
            onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
            className="w-20 h-10 p-1 border rounded dark:bg-black dark:border-gray-800"
          />
          <Input
            type="text"
            value={formData.primaryColor}
            onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
            placeholder="#3b82f6"
            pattern="^#[0-9A-Fa-f]{6}$"
            className="flex-1 dark:bg-black dark:border-gray-800 dark:text-white"
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          The main theme color for your store (hex format: #3b82f6)
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="logoUrl">Logo</Label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              id="logoUrl"
              type="url"
              value={formData.logoUrl}
              onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
              placeholder="https://example.com/logo.png or upload file"
              className="flex-1 dark:bg-black dark:border-gray-800 dark:text-white"
            />
            <div className="relative">
              <input
                type="file"
                id="logoUpload"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp,image/svg+xml"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleFileUpload(file, 'logo')
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploadingLogo}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingLogo}
                className="whitespace-nowrap"
              >
                {uploadingLogo ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Recommended size: 200x48 pixels (or similar aspect ratio). PNG or SVG format recommended for best quality. Max file size: 32MB. Images are stored in cloud storage (ImgBB).
          </p>
          {formData.logoUrl && (
            <div className="mt-2 space-y-2">
              <div className="inline-block border-2 border-dashed border-gray-300 dark:border-gray-700 p-2 rounded">
                <div className="relative" style={{ width: '200px', height: '48px' }}>
                  <img
                    src={formData.logoUrl}
                    alt="Logo preview"
                    className="absolute inset-0 object-contain"
                    style={{ maxWidth: '200px', maxHeight: '48px' }}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Preview size: 200x48px (actual display size)
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="heroTitle">Hero Title</Label>
        <Input
          id="heroTitle"
          value={formData.heroTitle}
          onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
          placeholder="Welcome to our store"
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Main headline displayed on your store homepage
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
        <Textarea
          id="heroSubtitle"
          value={formData.heroSubtitle}
          onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
          placeholder="Discover amazing products..."
          rows={3}
          className="dark:bg-black dark:border-gray-800 dark:text-white"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Supporting text displayed below the hero title
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="heroImageUrl">Hero Image</Label>
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              id="heroImageUrl"
              type="url"
              value={formData.heroImageUrl}
              onChange={(e) => setFormData({ ...formData, heroImageUrl: e.target.value })}
              placeholder="https://example.com/hero-image.jpg or upload file"
              className="flex-1 dark:bg-black dark:border-gray-800 dark:text-white"
            />
            <div className="relative">
              <input
                type="file"
                id="heroUpload"
                accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    handleFileUpload(file, 'hero')
                  }
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploadingHero}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingHero}
                className="whitespace-nowrap"
              >
                {uploadingHero ? 'Uploading...' : 'Upload'}
              </Button>
            </div>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Recommended size: 1920x500 pixels (16:4.2 aspect ratio). JPG or PNG format. This image will be used as the background for the hero section on your homepage. Max file size: 32MB. Images are stored in cloud storage (ImgBB).
          </p>
          {formData.heroImageUrl && (
            <div className="mt-2 space-y-2">
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded overflow-hidden">
                <div className="relative" style={{ width: '100%', paddingBottom: '26.04%' }}> {/* 16:4.2 aspect ratio */}
                  <img
                    src={formData.heroImageUrl}
                    alt="Hero image preview"
                    className="absolute inset-0 w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                </div>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Preview aspect ratio: 16:4.2 (1920x500px recommended)
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>
    </form>
  )
}

