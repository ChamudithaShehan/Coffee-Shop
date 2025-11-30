'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Loader2, RefreshCw } from 'lucide-react'

interface ManualPaymentUpdateButtonProps {
  storeSlug: string
  onSuccess?: () => void
}

export function ManualPaymentUpdateButton({ storeSlug, onSuccess }: ManualPaymentUpdateButtonProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleManualUpdate = async () => {
    setLoading(true)
    setMessage(null)
    setError(null)

    try {
      // For demo: Update payment status using client-side service
      const { getPaymentHistory, getBillingInfo, saveBillingInfo } = await import('@/lib/demo-services/client-billing')
      
      const payments = getPaymentHistory(storeSlug)
      const latestPayment = payments.find(p => p.paymentStatus === 'PENDING')
      
      if (latestPayment) {
        // Update payment status to PAID
        const updatedPayments = payments.map(p => 
          p.id === latestPayment.id 
            ? { 
                ...p, 
                paymentStatus: 'PAID' as const, 
                paidAt: new Date(),
                billingPeriodStart: p.billingPeriodStart instanceof Date ? p.billingPeriodStart : new Date(p.billingPeriodStart),
                billingPeriodEnd: p.billingPeriodEnd instanceof Date ? p.billingPeriodEnd : new Date(p.billingPeriodEnd),
                createdAt: p.createdAt instanceof Date ? p.createdAt : new Date(p.createdAt),
              }
            : p
        )
        localStorage.setItem(`billing_payments_${storeSlug}`, JSON.stringify(updatedPayments))
        
        // Update billing info
        const billingInfo = getBillingInfo(storeSlug)
        billingInfo.billingStatus = 'PAID'
        billingInfo.lastPaymentDate = new Date()
        billingInfo.isActive = true
        saveBillingInfo(storeSlug, billingInfo)
        
        setMessage('Payment status updated successfully!')
      
        // Call success callback or reload
        if (onSuccess) {
          setTimeout(() => {
            onSuccess()
          }, 1000)
        } else {
      setTimeout(() => {
        window.location.reload()
      }, 2000)
        }
      } else {
        throw new Error('No pending payment found')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      {message && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-800 dark:text-green-300 px-4 py-3 rounded text-sm">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}
      <Button
        onClick={handleManualUpdate}
        disabled={loading}
        variant="outline"
        size="sm"
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Updating...
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4 mr-2" />
            Manually Update Payment Status
          </>
        )}
      </Button>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Use this if payment was successful but status didn&apos;t update automatically
      </p>
    </div>
  )
}

