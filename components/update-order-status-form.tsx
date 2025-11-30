'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'

export function UpdateOrderStatusForm({
  storeSlug,
  orderId,
  currentStatus,
  currentPaymentStatus,
  paymentMethod,
}: {
  storeSlug: string
  orderId: string
  currentStatus: string
  currentPaymentStatus?: string
  paymentMethod?: string | null
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(currentStatus)
  const [paymentStatus, setPaymentStatus] = useState(currentPaymentStatus || 'PENDING')
  const isCOD = paymentMethod === 'CASH_ON_DELIVERY'

  const handleUpdate = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/seller/${storeSlug}/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (!response.ok) {
        throw new Error('Failed to update order status')
      }

      router.refresh()
    } catch (error) {
      console.error('Error updating order status:', error)
      alert('Failed to update order status')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdatePaymentStatus = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/seller/${storeSlug}/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ paymentStatus }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update payment status')
      }

      router.refresh()
    } catch (error) {
      console.error('Error updating payment status:', error)
      alert(error instanceof Error ? error.message : 'Failed to update payment status')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium mb-2 dark:text-gray-300">
          Order Status
        </label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full px-3 py-2 border rounded-md dark:bg-black dark:border-gray-800 dark:text-white"
        >
          <option value="PENDING">Pending</option>
          <option value="PROCESSING">Processing</option>
          <option value="SHIPPED">Shipped</option>
          <option value="DELIVERED">Delivered</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
        {isCOD && status === 'DELIVERED' && currentPaymentStatus === 'PENDING' && (
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            Payment will be automatically marked as PAID when order is delivered
          </p>
        )}
      </div>
      <Button onClick={handleUpdate} disabled={loading || status === currentStatus}>
        {loading ? 'Updating...' : 'Update Status'}
      </Button>

      {/* Payment Status Update for COD */}
      {isCOD && (
        <div className="pt-4 border-t dark:border-gray-800">
          <label className="block text-sm font-medium mb-2 dark:text-gray-300">
            Payment Status (Cash on Delivery)
          </label>
          <select
            value={paymentStatus}
            onChange={(e) => setPaymentStatus(e.target.value)}
            className="w-full px-3 py-2 border rounded-md dark:bg-black dark:border-gray-800 dark:text-white"
          >
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="FAILED">Failed</option>
          </select>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Mark payment as received when customer pays on delivery
          </p>
          <Button 
            onClick={handleUpdatePaymentStatus} 
            disabled={loading || paymentStatus === currentPaymentStatus}
            className="mt-2"
            variant="outline"
          >
            {loading ? 'Updating...' : 'Update Payment Status'}
          </Button>
        </div>
      )}
    </div>
  )
}




