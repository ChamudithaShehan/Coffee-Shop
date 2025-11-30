'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2 } from 'lucide-react'

// Declare PayHere global type
declare global {
  interface Window {
    payhere?: {
      startPayment: (payment: any) => void
    }
  }
}

interface BillingPaymentFormProps {
  storeSlug: string
  storeId: string
  amount: number
  orderCount: number
  billingPeriodStart: Date
  billingPeriodEnd: Date
  onSuccess?: () => void
}

export function BillingPaymentForm({
  storeSlug,
  storeId,
  amount,
  orderCount,
  billingPeriodStart,
  billingPeriodEnd,
  onSuccess,
}: BillingPaymentFormProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load PayHere SDK
  useEffect(() => {
    const existingScript = document.querySelector('script[src*="payhere.js"]')
    if (existingScript) {
      return
    }

    const script = document.createElement('script')
    script.src = 'https://www.payhere.lk/lib/payhere.js'
    script.async = true
    script.onload = () => {
      console.log('PayHere SDK loaded for SaaS billing')
    }
    script.onerror = () => {
      console.error('Failed to load PayHere SDK')
    }
    document.body.appendChild(script)
  }, [])

  const handlePayment = async () => {
    setLoading(true)
    setError(null)

    try {
      // For demo: Simulate payment success
      // In a real app, this would call PayHere API
      const { addPaymentRecord } = await import('@/lib/demo-services/client-billing')
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Add payment record
      addPaymentRecord(storeSlug, {
          storeId,
          amount,
          orderCount,
        billingPeriodStart,
        billingPeriodEnd,
        paymentStatus: 'PAID',
        paidAt: new Date(),
      })

      // Call success callback
      if (onSuccess) {
        onSuccess()
      } else {
        // Reload page to show updated status
        window.location.reload()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
        <div className="flex justify-between items-center mb-2">
          <span className="text-gray-600 dark:text-gray-400">Amount to Pay:</span>
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            LKR {amount.toLocaleString()}
          </span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Based on {orderCount} orders from last month (LKR 50 per order)
        </p>
      </div>

      <Button
        onClick={handlePayment}
        disabled={loading}
        className="w-full"
        size="lg"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          'Pay with PayHere'
        )}
      </Button>
    </div>
  )
}

