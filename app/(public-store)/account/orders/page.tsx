import { notFound, redirect } from 'next/navigation'
import { getCustomerSession } from '@/lib/utils/customer-session'
import { OrdersList } from '@/components/orders-list'
import { LogoutButton } from '@/components/customer-logout-button'
import { StoreHeaderClient } from '@/components/store-header-client'
import { StoreFooter } from '@/components/store-footer'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'

export default async function CustomerOrdersPage() {
  const { tenant, storeSlug } = await getTenantFromRequest()

  if (!tenant || !storeSlug) {
    notFound()
  }

  // Check authentication
  const customer = await getCustomerSession(storeSlug)

  if (!customer) {
    redirect(`/account/login`)
  }

  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-black dark:to-gray-900">
      <StoreHeaderClient 
        tenant={tenant} 
        storeSlug={storeSlug}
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
          <LogoutButton storeSlug={storeSlug} />
        </div>

        <OrdersList storeSlug={storeSlug} customerId={customer.id} />
      </div>

      <StoreFooter tenant={tenant} storeSlug={storeSlug} />
    </div>
  )
}

