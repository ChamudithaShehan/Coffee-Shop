import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { StoreHeaderClient } from '@/components/store-header-client'
import { StoreFooter } from '@/components/store-footer'
import { ResetPasswordForm } from '@/components/reset-password-form'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'

export default async function ResetPasswordPage({
  params,
  searchParams,
}: {
  params: { storeSlug: string }
  searchParams: { email?: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)

  if (!tenant) {
    notFound()
  }

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(params.storeSlug)
  const wishlistCount = await getWishlistCount(params.storeSlug)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-black dark:to-gray-900">
      <StoreHeaderClient 
        tenant={tenant} 
        storeSlug={params.storeSlug} 
        showAccountLink={false}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />
      
      <div className="flex items-center justify-center px-4 py-12 min-h-[calc(100vh-200px)]">
        <ResetPasswordForm 
          storeSlug={params.storeSlug} 
          primaryColor={primaryColor}
          email={searchParams.email || ''}
        />
      </div>

      <StoreFooter tenant={tenant} storeSlug={params.storeSlug} />
    </div>
  )
}

