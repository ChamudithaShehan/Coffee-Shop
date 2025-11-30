import { getTenantBySlug } from '@/lib/tenant'
import { notFound, redirect } from 'next/navigation'
import { getCustomerSession } from '@/lib/utils/customer-session'
import { OrdersList } from '@/components/orders-list'
import { LogoutButton } from '@/components/customer-logout-button'
import { StoreHeaderClient } from '@/components/store-header-client'
import { StoreFooter } from '@/components/store-footer'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'

export default async function CustomerOrdersPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)

  if (!tenant) {
    notFound()
  }

  // Check authentication
  const customer = await getCustomerSession(params.storeSlug)

  if (!customer) {
    redirect(`/${params.storeSlug}/account/login`)
  }

  const cartCount = await getCartCount(params.storeSlug)
  const wishlistCount = await getWishlistCount(params.storeSlug)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-black dark:to-gray-900">
      <StoreHeaderClient 
        tenant={tenant} 
        storeSlug={params.storeSlug}
        cartCount={cartCount}
        wishlistCount={wishlistCount}
      />
      
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              My Orders
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              View and track your orders
            </p>
          </div>
          <LogoutButton storeSlug={params.storeSlug} />
        </div>

        <OrdersList storeSlug={params.storeSlug} customerId={customer.id} />
      </div>

      <StoreFooter tenant={tenant} storeSlug={params.storeSlug} />
    </div>
  )
}




