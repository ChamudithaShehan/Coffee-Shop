import Link from 'next/link'
import type { TenantConfig } from '@/lib/tenant'

interface StoreFooterProps {
  tenant: TenantConfig
  storeSlug: string
}

export function StoreFooter({ tenant, storeSlug }: StoreFooterProps) {
  return (
    <footer className="bg-gray-900 text-white py-12 mt-20 dark:bg-black dark:border-t dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
              {tenant.businessName || tenant.storeName}
            </h3>
            <p className="text-gray-400">Your trusted shopping destination</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link href={`/${storeSlug}`} className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href={`/${storeSlug}/products`} className="hover:text-white transition-colors">All Products</Link></li>
              <li><Link href={`/${storeSlug}/cart`} className="hover:text-white transition-colors">Cart</Link></li>
              <li><Link href={`/${storeSlug}/wishlist`} className="hover:text-white transition-colors">Wishlist</Link></li>
              <li><Link href={`/account/orders`} className="hover:text-white transition-colors">My Orders</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">About</h4>
            <p className="text-gray-400 text-sm">
              Discover new arrivals, best sellers, and exclusive deals tailored for you. Your favorite products in one place.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8 text-center text-gray-400 space-y-4">
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
            {tenant.refundPolicyUrl && (
              <a
                href={tenant.refundPolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
              >
                Refund Policy
              </a>
            )}
            {tenant.privacyPolicyUrl && (
              <a
                href={tenant.privacyPolicyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
              >
                Privacy Policy
              </a>
            )}
            {tenant.termsUrl && (
              <a
                href={tenant.termsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
              >
                Terms &amp; Conditions
              </a>
            )}
          </div>
          <p className="text-xs sm:text-sm">
            &copy; {new Date().getFullYear()} {tenant.businessName || tenant.storeName}. All rights reserved.{' '}
            <span className="block sm:inline">
              Developed by{' '}
              <a
                href="https://braintisa.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-white hover:text-white"
              >
                Brain<span style={{ color: '#FEC009' }}>t</span>isa
              </a>.
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}

