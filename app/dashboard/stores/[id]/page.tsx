'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { 
  ArrowLeft,
  Save,
  Settings,
  Palette,
  Globe,
  Eye,
  ExternalLink,
  Download,
  Database
} from 'lucide-react'
import { getDemoStore } from '@/lib/demo-data'

interface Store {
  id: string
  storeName: string
  storeSlug: string
  dbName: string
  businessName: string | null
  customDomain: string | null
  primaryColor: string
  logoUrl: string | null
  heroTitle: string | null
  heroSubtitle: string | null
  heroImageUrl: string | null
  isActive: boolean
  createdAt: string
}

export default function StoreEditPage() {
  const params = useParams()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [store, setStore] = useState<Store | null>(null)
  const [formData, setFormData] = useState({
    businessName: '',
    primaryColor: '#3b82f6',
    logoUrl: '',
    heroTitle: '',
    heroSubtitle: '',
    heroImageUrl: '',
    customDomain: '',
    payhereMerchantId: '',
    payhereSecretId: '',
  })

  useEffect(() => {
    if (params.id) {
      fetchStore()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]) // fetchStore is intentionally excluded to prevent infinite loop

  const fetchStore = () => {
    try {
      // Use demo store data
      const demoStore = getDemoStore()
      const demoStoreData: Store = {
        id: demoStore.id,
        storeName: demoStore.storeName,
        storeSlug: demoStore.storeSlug,
        dbName: `${demoStore.storeSlug}_db`,
        businessName: demoStore.businessName,
        customDomain: null,
        primaryColor: demoStore.primaryColor,
        logoUrl: demoStore.logoUrl,
        heroTitle: demoStore.heroTitle,
        heroSubtitle: demoStore.heroSubtitle,
        heroImageUrl: demoStore.heroImageUrl,
        isActive: demoStore.isActive,
        createdAt: new Date().toISOString(),
      }

      setStore(demoStoreData)
      setFormData({
        businessName: demoStore.businessName || '',
        primaryColor: demoStore.primaryColor || '#3b82f6',
        logoUrl: demoStore.logoUrl || '',
        heroTitle: demoStore.heroTitle || '',
        heroSubtitle: demoStore.heroSubtitle || '',
        heroImageUrl: demoStore.heroImageUrl || '',
        customDomain: '',
        payhereMerchantId: '',
        payhereSecretId: '',
      })
    } catch (error) {
      console.error('Error fetching store:', error)
      setError(error instanceof Error ? error.message : 'Failed to load store')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (params.id) {
      fetchStore()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)

    try {
      // For demo: simulate save (store in localStorage)
      if (typeof window !== 'undefined' && store) {
        const key = `demo_store_${store.id}`
        localStorage.setItem(key, JSON.stringify({
          ...store,
          ...formData,
        }))
      }

      // Update local state
      if (store) {
        setStore({
          ...store,
          businessName: formData.businessName,
          primaryColor: formData.primaryColor,
          logoUrl: formData.logoUrl,
          heroTitle: formData.heroTitle,
          heroSubtitle: formData.heroSubtitle,
          heroImageUrl: formData.heroImageUrl,
          customDomain: formData.customDomain || null,
        })
      }

      alert('Store updated successfully! (Demo mode - changes saved locally)')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setSaving(false)
    }
  }

  const handleExportDb = () => {
    if (!store) return

    setExporting(true)
    setError(null)

    try {
      // For demo: create a mock SQL export
      const sqlContent = `-- Demo Database Export for ${store.storeName}
-- This is a static demo export
-- Generated: ${new Date().toISOString()}

-- Store Information
SELECT * FROM stores WHERE id = '${store.id}';

-- Products
SELECT * FROM products;

-- Categories
SELECT * FROM categories;

-- Orders
SELECT * FROM orders;

-- Customers
SELECT * FROM customers;
`
      
      // Create a blob and download
      const blob = new Blob([sqlContent], { type: 'application/sql' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${store.storeSlug}_backup_${new Date().toISOString().split('T')[0]}.sql`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to export database')
    } finally {
      setExporting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading store...</p>
        </div>
      </div>
    )
  }

  if (!store) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Store not found</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">The store you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/dashboard/stores">
          <Button>Back to Stores</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link href="/dashboard/stores">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {store.businessName || store.storeName}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage store settings and configuration</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Link href={`/${store.storeSlug}`} target="_blank">
            <Button variant="outline">
              <Eye className="h-4 w-4 mr-2" />
              View Store
              <ExternalLink className="h-4 w-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Store Info Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Store Slug</CardTitle>
          </CardHeader>
          <CardContent>
            <code className="text-sm bg-gray-100 dark:bg-gray-900 dark:text-white px-2 py-1 rounded">{store.storeSlug}</code>
          </CardContent>
        </Card>
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Database</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between gap-2">
              <code className="text-sm bg-gray-100 dark:bg-gray-900 dark:text-white px-2 py-1 rounded flex-1 truncate">{store.dbName}</code>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportDb}
                disabled={exporting}
                className="flex-shrink-0 h-[26px] px-2 focus:ring-2 focus:ring-black dark:focus:ring-white"
                title="Export database backup"
              >
                <Download className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <Badge 
              variant={store.isActive ? "default" : "secondary"}
              className={store.isActive ? "bg-black text-white dark:bg-white dark:text-black" : "bg-gray-200 dark:bg-gray-800"}
            >
              {store.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSubmit}>
        <Tabs defaultValue="general" className="space-y-6">
          <TabsList>
            <TabsTrigger value="general" className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>General</span>
            </TabsTrigger>
            <TabsTrigger value="appearance" className="flex items-center space-x-2">
              <Palette className="h-4 w-4" />
              <span>Appearance</span>
            </TabsTrigger>
            <TabsTrigger value="domain" className="flex items-center space-x-2">
              <Globe className="h-4 w-4" />
              <span>Domain</span>
            </TabsTrigger>
          </TabsList>

          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>
                  Basic information about your store
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                    placeholder="Your Business Name"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    This will be displayed as the store name
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="heroTitle">Hero Title</Label>
                  <Input
                    id="heroTitle"
                    value={formData.heroTitle}
                    onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
                    placeholder="Welcome to our store"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
                  <Input
                    id="heroSubtitle"
                    value={formData.heroSubtitle}
                    onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
                    placeholder="Find amazing products"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="appearance" className="space-y-6">
            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="dark:text-white">Appearance</CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Customize the look and feel of your store
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      className="w-20 h-10"
                    />
                    <Input
                      value={formData.primaryColor}
                      onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
                      placeholder="#3b82f6"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    type="url"
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                    placeholder="https://example.com/logo.png"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="heroImageUrl">Hero Image URL</Label>
                  <Input
                    id="heroImageUrl"
                    type="url"
                    value={formData.heroImageUrl}
                    onChange={(e) => setFormData({ ...formData, heroImageUrl: e.target.value })}
                    placeholder="https://example.com/hero.jpg"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="domain" className="space-y-6">
            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="dark:text-white">Custom Domain</CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Connect your own domain to this store
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="customDomain">Custom Domain</Label>
                  <Input
                    id="customDomain"
                    value={formData.customDomain}
                    onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
                    placeholder="toyshop.com"
                    className="focus:ring-2 focus:ring-black focus:border-black"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Enter your domain without http:// or https://. Make sure to configure DNS settings.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="dark:text-white">PayHere Payment Settings</CardTitle>
                <CardDescription className="dark:text-gray-400">
                  Configure PayHere payment gateway credentials
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="payhereMerchantId">PayHere Merchant ID</Label>
                  <Input
                    id="payhereMerchantId"
                    value={formData.payhereMerchantId}
                    onChange={(e) => setFormData({ ...formData, payhereMerchantId: e.target.value })}
                    placeholder="Enter your PayHere Merchant ID"
                    className="focus:ring-2 focus:ring-black focus:border-black"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your PayHere merchant ID for payment processing
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="payhereSecretId">PayHere Secret ID</Label>
                  <Input
                    id="payhereSecretId"
                    type="password"
                    value={formData.payhereSecretId}
                    onChange={(e) => setFormData({ ...formData, payhereSecretId: e.target.value })}
                    placeholder="Enter your PayHere Secret ID"
                    className="focus:ring-2 focus:ring-black focus:border-black"
                  />
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your PayHere secret key for secure payment verification. This is used to verify payment callbacks.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-4 pt-6">
          <Link href="/dashboard/stores">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={saving}>
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  )
}

