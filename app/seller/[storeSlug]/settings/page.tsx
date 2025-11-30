import { getTenantBySlug } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ExternalLink, Store } from 'lucide-react'
import { SellerChangePasswordForm } from '@/components/seller-change-password-form'
import { StoreSettingsForm } from '@/components/store-settings-form'

export default async function SellerSettingsPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  const session = await getSellerSession()
  
  if (!tenant) {
    redirect('/seller/login')
  }

  if (!session || session.storeSlug !== params.storeSlug) {
    redirect('/seller/login')
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Store Settings</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your store configuration and preferences
        </p>
      </div>

      {/* Store Customization */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Store Customization</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Customize your store appearance and branding
          </CardDescription>
        </CardHeader>
        <CardContent>
          <StoreSettingsForm
            storeSlug={params.storeSlug}
            initialData={{
              heroTitle: tenant.heroTitle,
              heroSubtitle: tenant.heroSubtitle,
              primaryColor: tenant.primaryColor,
              logoUrl: tenant.logoUrl,
              heroImageUrl: tenant.heroImageUrl,
            }}
          />
        </CardContent>
      </Card>

      {/* Store Information */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Store Information</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View your store details
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Store Name</p>
            <p className="font-medium dark:text-white">{tenant.storeName}</p>
          </div>
          {tenant.businessName && (
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Business Name</p>
              <p className="font-medium dark:text-white">{tenant.businessName}</p>
            </div>
          )}
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Store URL</p>
            <Link
              href={`/${params.storeSlug}`}
              target="_blank"
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-2"
            >
              <span>/{params.storeSlug}</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
          {tenant.customDomain && (
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Custom Domain</p>
              <p className="font-medium dark:text-white">{tenant.customDomain}</p>
            </div>
          )}
          <div className="pt-4 border-t dark:border-gray-800">
            <Link
              href={`/${params.storeSlug}`}
              target="_blank"
              className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:underline"
            >
              <Store className="h-4 w-4" />
              <span>View Customer Dashboard (Public Store)</span>
              <ExternalLink className="h-4 w-4" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Account Settings */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Account Settings</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Manage your seller account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Email</p>
            <p className="font-medium dark:text-white">{session.email}</p>
          </div>
          {session.name && (
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Name</p>
              <p className="font-medium dark:text-white">{session.name}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Change Password */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Change Password</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Update your account password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SellerChangePasswordForm storeSlug={params.storeSlug} />
        </CardContent>
      </Card>
    </div>
  )
}


