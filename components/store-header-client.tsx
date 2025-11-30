'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ShoppingCart, Heart, Settings, Coffee } from 'lucide-react'
import type { TenantConfig } from '@/lib/tenant'

interface StoreHeaderClientProps {
  tenant: TenantConfig
  storeSlug: string
  showAccountLink?: boolean
  cartCount: number
  wishlistCount: number
}

export function StoreHeaderClient({ 
  tenant, 
  storeSlug, 
  showAccountLink = true,
  cartCount,
  wishlistCount
}: StoreHeaderClientProps) {
  const primaryColor = tenant.primaryColor || '#3b82f6'

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm dark:bg-black/80 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href={`/${storeSlug}`} className="flex items-center gap-3 group">
            {tenant.logoUrl ? (
              <div className="relative h-12 flex items-center rounded-xl overflow-hidden ring-2 ring-gray-200 group-hover:ring-2 group-hover:ring-opacity-50 transition-all bg-white dark:ring-gray-800">
                <Image
                  src={tenant.logoUrl}
                  alt={tenant.businessName || tenant.storeName}
                  width={200}
                  height={48}
                  className="h-12 w-auto object-contain"
                  style={{ width: 'auto', maxWidth: '200px' }}
                  unoptimized={tenant.logoUrl.startsWith('http')}
                  priority
                />
              </div>
            ) : (
              <div className="relative h-10 w-10 sm:h-12 sm:w-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 ring-2 ring-amber-200 group-hover:ring-amber-300 transition-all shadow-md group-hover:shadow-lg">
                <Coffee className="h-6 w-6 sm:h-7 sm:w-7 text-white" strokeWidth={2.5} />
              </div>
            )}
            <div>
              <h1 className="text-xs sm:text-sm md:text-lg lg:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent dark:from-white dark:to-gray-300">
                {tenant.businessName || tenant.storeName}
              </h1>
              <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400">Shop with confidence ✨</p>
            </div>
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            {/* Admin Dashboard Link */}
            <Link href={`/seller/${storeSlug}/overview`}>
              <Button 
                variant="ghost" 
                size="sm"
                className="hidden md:flex hover:scale-105 transition-transform text-xs"
                style={{ color: primaryColor }}
                title="Store Admin Dashboard"
              >
                <Settings className="h-4 w-4 mr-1.5" />
                Admin
              </Button>
            </Link>
            {showAccountLink && (
              <Link href={`/account/orders`}>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="hidden sm:flex hover:scale-105 transition-transform dark:text-white"
                  style={{ color: primaryColor }}
                >
                  My Orders
                </Button>
              </Link>
            )}
            <Link href={`/${storeSlug}/wishlist`}>
              <Button 
                variant="ghost" 
                size="icon"
                className="relative hover:scale-105 transition-transform dark:text-white"
                style={{ color: primaryColor }}
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Button>
            </Link>
            <Link href={`/${storeSlug}/cart`}>
              <Button 
                variant="outline" 
                className="relative hover:scale-105 transition-transform dark:border-gray-800 dark:text-white"
                style={{ borderColor: primaryColor }}
              >
                <ShoppingCart className="h-5 w-5 mr-2" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span 
                    className="absolute -top-2 -right-2 text-white text-xs font-bold rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center shadow-lg"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}

