import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import type { TenantConfig } from '@/lib/tenant'
import { StoreHeaderClient } from './store-header-client'

interface StoreHeaderProps {
  tenant: TenantConfig
  storeSlug: string
  showAccountLink?: boolean
}

export async function StoreHeader({ tenant, storeSlug, showAccountLink = true }: StoreHeaderProps) {
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  return (
    <StoreHeaderClient 
      tenant={tenant}
      storeSlug={storeSlug}
      showAccountLink={showAccountLink}
      cartCount={cartCount}
      wishlistCount={wishlistCount}
    />
  )
}

