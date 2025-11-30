import { AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

interface StorePaymentBannerProps {
  storeSlug: string
  primaryColor: string
}

export function StorePaymentBanner({ storeSlug, primaryColor }: StorePaymentBannerProps) {
  return (
    <div 
      className="w-full min-h-screen flex items-center justify-center py-8 px-4"
      style={{ backgroundColor: `${primaryColor}15` }}
    >
      <div className="max-w-2xl mx-auto text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <AlertCircle className="h-8 w-8" style={{ color: primaryColor }} />
          <h2 className="text-2xl font-bold" style={{ color: primaryColor }}>
            Payment Required
          </h2>
        </div>
        <p className="text-gray-700 dark:text-gray-300 mb-6 text-lg">
          This store is currently unavailable due to an overdue SaaS subscription payment.
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Please contact the store owner to resolve this issue. Store owners can access their dashboard to make a payment.
        </p>
        <div className="flex justify-center">
          <Link href={`/seller/${storeSlug}/billing`}>
            <Button 
              size="lg"
              style={{ backgroundColor: primaryColor, color: 'white' }}
              className="hover:opacity-90"
            >
              Go to Seller Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

