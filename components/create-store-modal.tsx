'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface CreateStoreModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateStoreModal({ open, onOpenChange }: CreateStoreModalProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    storeName: '',
    businessName: '',
    primaryColor: '#000000',
    logoUrl: '',
    heroTitle: '',
    heroSubtitle: '',
    heroImageUrl: '',
    refundPolicyUrl: '',
    privacyPolicyUrl: '',
    termsUrl: '',
    customDomain: '',
    payhereMerchantId: '',
    payhereSecretId: '',
    dbHost: '',
    dbPort: '',
    dbUser: '',
    dbPassword: '',
    sellerEmail: '',
    sellerPassword: '',
    sellerName: '',
    storeEmail: '',
    storeEmailAppPassword: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const response = await fetch('/api/stores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          storeName: formData.storeName,
          businessName: formData.businessName || undefined,
          primaryColor: formData.primaryColor,
          logoUrl: formData.logoUrl || undefined,
          heroTitle: formData.heroTitle || undefined,
          heroSubtitle: formData.heroSubtitle || undefined,
          heroImageUrl: formData.heroImageUrl || undefined,
          refundPolicyUrl: formData.refundPolicyUrl || undefined,
          privacyPolicyUrl: formData.privacyPolicyUrl || undefined,
          termsUrl: formData.termsUrl || undefined,
          customDomain: formData.customDomain || undefined,
          payhereMerchantId: formData.payhereMerchantId || undefined,
          payhereSecretId: formData.payhereSecretId || undefined,
          dbHost: formData.dbHost || undefined,
          dbPort: formData.dbPort ? parseInt(formData.dbPort) : undefined,
          dbUser: formData.dbUser || undefined,
          dbPassword: formData.dbPassword || undefined,
          sellerEmail: formData.sellerEmail || undefined,
          sellerPassword: formData.sellerPassword || undefined,
          sellerName: formData.sellerName || undefined,
          storeEmail: formData.storeEmail || undefined,
          storeEmailAppPassword: formData.storeEmailAppPassword || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create store')
      }

      // Close modal and reset form
      onOpenChange(false)
      setFormData({
        storeName: '',
        businessName: '',
        primaryColor: '#000000',
        logoUrl: '',
        heroTitle: '',
        heroSubtitle: '',
        heroImageUrl: '',
        refundPolicyUrl: '',
        privacyPolicyUrl: '',
        termsUrl: '',
        customDomain: '',
        payhereMerchantId: '',
        payhereSecretId: '',
        dbHost: '',
        dbPort: '',
        dbUser: '',
        dbPassword: '',
        sellerEmail: '',
        sellerPassword: '',
        sellerName: '',
        storeEmail: '',
        storeEmailAppPassword: '',
      })

      // Refresh the page or redirect
      router.refresh()
      window.location.href = `/${data.store.storeSlug}`
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto dark:bg-black dark:border-gray-800">
        <DialogHeader>
          <DialogTitle>Create New Store</DialogTitle>
          <DialogDescription>
            Create a new e-commerce store. A database will be automatically created.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="storeName">Store Name *</Label>
            <Input
              id="storeName"
              required
              value={formData.storeName}
              onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
              placeholder="e.g., Toy Shop"
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              This will be used to generate the store URL: braintisa.com/toy_shop
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Seller Account (Optional)</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Create a seller account for this store. The seller can login at /seller/login to manage the store. If you provide email, password is required.
            </p>
            <div className="space-y-2">
              <Label htmlFor="sellerEmail">Seller Email</Label>
              <Input
                id="sellerEmail"
                type="email"
                value={formData.sellerEmail}
                onChange={(e) => setFormData({ ...formData, sellerEmail: e.target.value })}
                placeholder="seller@example.com"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerPassword">Seller Password</Label>
              <Input
                id="sellerPassword"
                type="password"
                value={formData.sellerPassword}
                onChange={(e) => setFormData({ ...formData, sellerPassword: e.target.value })}
                placeholder="Enter password for seller (min 6 characters)"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Minimum 6 characters required
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sellerName">Seller Name (Optional)</Label>
              <Input
                id="sellerName"
                value={formData.sellerName}
                onChange={(e) => setFormData({ ...formData, sellerName: e.target.value })}
                placeholder="Seller Name"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="businessName">Business Name</Label>
            <Input
              id="businessName"
              value={formData.businessName}
              onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
              placeholder="e.g., Toy Shop Inc."
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
          </div>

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
                placeholder="#000000"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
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
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="heroTitle">Hero Title</Label>
            <Input
              id="heroTitle"
              value={formData.heroTitle}
              onChange={(e) => setFormData({ ...formData, heroTitle: e.target.value })}
              placeholder="Welcome to our store"
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="heroSubtitle">Hero Subtitle</Label>
            <Input
              id="heroSubtitle"
              value={formData.heroSubtitle}
              onChange={(e) => setFormData({ ...formData, heroSubtitle: e.target.value })}
              placeholder="Find amazing products"
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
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
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Policy URLs (Optional)</h3>
            <div className="space-y-2">
              <Label htmlFor="refundPolicyUrl">Refund Policy URL</Label>
              <Input
                id="refundPolicyUrl"
                type="url"
                value={formData.refundPolicyUrl}
                onChange={(e) => setFormData({ ...formData, refundPolicyUrl: e.target.value })}
                placeholder="https://example.com/refund-policy"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="privacyPolicyUrl">Privacy Policy URL</Label>
              <Input
                id="privacyPolicyUrl"
                type="url"
                value={formData.privacyPolicyUrl}
                onChange={(e) => setFormData({ ...formData, privacyPolicyUrl: e.target.value })}
                placeholder="https://example.com/privacy-policy"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="termsUrl">Terms & Conditions URL</Label>
              <Input
                id="termsUrl"
                type="url"
                value={formData.termsUrl}
                onChange={(e) => setFormData({ ...formData, termsUrl: e.target.value })}
                placeholder="https://example.com/terms"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="customDomain">Custom Domain (Optional)</Label>
            <Input
              id="customDomain"
              value={formData.customDomain}
              onChange={(e) => setFormData({ ...formData, customDomain: e.target.value })}
              placeholder="toyshop.com"
              className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
            />
            <p className="text-xs text-gray-500 dark:text-gray-400">
              You can map a custom domain later. Leave empty for now.
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">PayHere Payment Settings (Optional)</h3>
            <div className="space-y-2">
              <Label htmlFor="payhereMerchantId">PayHere Merchant ID</Label>
              <Input
                id="payhereMerchantId"
                value={formData.payhereMerchantId}
                onChange={(e) => setFormData({ ...formData, payhereMerchantId: e.target.value })}
                placeholder="Enter your PayHere Merchant ID"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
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
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Your PayHere secret key for secure payment verification
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Email Settings (Optional)</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Configure Gmail credentials for sending invoices to customers and OTP codes for password recovery. You need to create an App Password in your Google Account settings.
            </p>
            <div className="space-y-2">
              <Label htmlFor="storeEmail">Store Gmail Address</Label>
              <Input
                id="storeEmail"
                type="email"
                value={formData.storeEmail}
                onChange={(e) => setFormData({ ...formData, storeEmail: e.target.value })}
                placeholder="store@gmail.com"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                The Gmail address that will send invoices and OTP codes
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="storeEmailAppPassword">Gmail App Password</Label>
              <Input
                id="storeEmailAppPassword"
                type="password"
                value={formData.storeEmailAppPassword}
                onChange={(e) => setFormData({ ...formData, storeEmailAppPassword: e.target.value })}
                placeholder="Enter 16-character app password"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Generate an App Password from your Google Account settings (Security → 2-Step Verification → App passwords)
              </p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t dark:border-gray-800">
            <h3 className="font-semibold text-sm text-gray-900 dark:text-white">Database Connection (Optional)</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Leave empty to use default database connection. Provide custom credentials to use a different MySQL server for this store.
            </p>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dbHost">Database Host</Label>
                <Input
                  id="dbHost"
                  value={formData.dbHost}
                  onChange={(e) => setFormData({ ...formData, dbHost: e.target.value })}
                  placeholder="localhost or IP"
                  className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dbPort">Database Port</Label>
                <Input
                  id="dbPort"
                  type="number"
                  value={formData.dbPort}
                  onChange={(e) => setFormData({ ...formData, dbPort: e.target.value })}
                  placeholder="3306"
                  className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dbUser">Database User</Label>
              <Input
                id="dbUser"
                value={formData.dbUser}
                onChange={(e) => setFormData({ ...formData, dbUser: e.target.value })}
                placeholder="root or database user"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dbPassword">Database Password</Label>
              <Input
                id="dbPassword"
                type="password"
                value={formData.dbPassword}
                onChange={(e) => setFormData({ ...formData, dbPassword: e.target.value })}
                placeholder="Database password"
                className="focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black dark:focus:border-white"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="focus:ring-2 focus:ring-black dark:focus:ring-white"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-100 focus:ring-2 focus:ring-black dark:focus:ring-white focus:ring-offset-2"
            >
              {loading ? 'Creating Store...' : 'Create Store'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

