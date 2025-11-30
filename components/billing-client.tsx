'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BillingPaymentForm } from '@/components/billing-payment-form'
import { ManualPaymentUpdateButton } from '@/components/manual-payment-update-button'
import { PaymentCountdown } from '@/components/payment-countdown'
import { AlertCircle, CheckCircle, Clock, DollarSign, ShoppingCart } from 'lucide-react'
import { 
  getBillingInfo, 
  getLastMonthOrderCount, 
  calculateMonthlyFee, 
  getLatestPayment 
} from '@/lib/demo-services/client-billing'

interface BillingClientProps {
  storeSlug: string
  storeId: string
  billingPeriodStart: Date
  billingPeriodEnd: Date
}

export function BillingClient({ 
  storeSlug, 
  storeId, 
  billingPeriodStart, 
  billingPeriodEnd 
}: BillingClientProps) {
  const [billingInfo, setBillingInfo] = useState(getBillingInfo(storeSlug))
  const [orderCount, setOrderCount] = useState(0)
  const [monthlyFee, setMonthlyFee] = useState(0)
  const [latestPayment, setLatestPayment] = useState(getLatestPayment(storeSlug))

  useEffect(() => {
    // Calculate order count and fee
    const count = getLastMonthOrderCount()
    const fee = calculateMonthlyFee(count)
    setOrderCount(count)
    setMonthlyFee(fee)
    
    // Refresh billing info and payment
    setBillingInfo(getBillingInfo(storeSlug))
    setLatestPayment(getLatestPayment(storeSlug))
  }, [storeSlug])

  // Check if payment is overdue (more than 3 days past due date)
  const isOverdue = billingInfo.paymentDueDate 
    ? new Date(billingInfo.paymentDueDate) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    : false

  // Check if due date is within 30 days (to show countdown)
  const showCountdown = billingInfo.paymentDueDate && !isOverdue && billingInfo.billingStatus !== 'PAID'
  const dueDate = billingInfo.paymentDueDate ? new Date(billingInfo.paymentDueDate) : null
  const daysUntilDue = dueDate 
    ? Math.ceil((dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
    : null
  const shouldShowCountdown = showCountdown && daysUntilDue !== null && daysUntilDue <= 30 && daysUntilDue >= 0

  const handlePaymentSuccess = () => {
    // Refresh billing info and payment after successful payment
    setBillingInfo(getBillingInfo(storeSlug))
    setLatestPayment(getLatestPayment(storeSlug))
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">SaaS Billing</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Manage your monthly subscription and payments
        </p>
      </div>

      {/* Payment Countdown Timer */}
      {shouldShowCountdown && dueDate && (
        <Card className="dark:bg-black dark:border-gray-800">
          <CardContent className="pt-6">
            <PaymentCountdown dueDate={dueDate} />
          </CardContent>
        </Card>
      )}

      {/* Payment Status Alert */}
      {(billingInfo.billingStatus === 'OVERDUE' || isOverdue || !billingInfo.isActive) && (
        <Card className="border-red-500 dark:border-red-800 bg-red-50 dark:bg-red-900/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-red-900 dark:text-red-200 mb-1">
                  Payment Required
                </h3>
                <p className="text-sm text-red-800 dark:text-red-300">
                  {!billingInfo.isActive 
                    ? 'Your store has been deactivated due to overdue payment. Please pay your SaaS fee to reactivate your store.'
                    : 'Your payment is overdue. Please pay your SaaS fee within 3 days to avoid store deactivation.'
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Billing Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Last Month Orders
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {orderCount}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {billingPeriodStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Monthly Fee
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <DollarSign className="h-8 w-8 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  LKR {monthlyFee.toLocaleString()}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {orderCount === 0 
                    ? 'Minimum fee (LKR 50)'
                    : `${orderCount} orders × LKR 50`
                  }
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Payment Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {billingInfo.billingStatus === 'PAID' ? (
                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              ) : isOverdue ? (
                <AlertCircle className="h-8 w-8 text-red-600 dark:text-red-400" />
              ) : (
                <Clock className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
              )}
              <div>
                <Badge 
                  className={
                    billingInfo.billingStatus === 'PAID' 
                      ? 'bg-green-500 text-white'
                      : isOverdue || billingInfo.billingStatus === 'OVERDUE'
                      ? 'bg-red-500 text-white'
                      : 'bg-yellow-500 text-white'
                  }
                >
                  {billingInfo.billingStatus === 'PAID' 
                    ? 'Paid' 
                    : isOverdue || billingInfo.billingStatus === 'OVERDUE'
                    ? 'Overdue'
                    : 'Pending'}
                </Badge>
                {billingInfo.paymentDueDate && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Due: {new Date(billingInfo.paymentDueDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Form */}
      {monthlyFee > 0 && (billingInfo.billingStatus !== 'PAID' || isOverdue) && (
        <Card className="dark:bg-black dark:border-gray-800">
          <CardHeader>
            <CardTitle className="dark:text-white">Pay Monthly Fee</CardTitle>
            <CardDescription className="dark:text-gray-400">
              Pay your SaaS subscription fee for {billingPeriodStart.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BillingPaymentForm
              storeSlug={storeSlug}
              storeId={storeId}
              amount={monthlyFee}
              orderCount={orderCount}
              billingPeriodStart={billingPeriodStart}
              billingPeriodEnd={billingPeriodEnd}
              onSuccess={handlePaymentSuccess}
            />
          </CardContent>
        </Card>
      )}

      {/* Payment History */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">Payment History</CardTitle>
          <CardDescription className="dark:text-gray-400">
            View your past SaaS payments
          </CardDescription>
        </CardHeader>
        <CardContent>
          {latestPayment ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg dark:border-gray-800">
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {new Date(latestPayment.billingPeriodStart).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                  </p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {latestPayment.orderCount} orders × LKR 50 = LKR {Number(latestPayment.amount).toLocaleString()}
                  </p>
                  {latestPayment.paidAt && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Paid on {new Date(latestPayment.paidAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  )}
                </div>
                <Badge 
                  className={
                    latestPayment.paymentStatus === 'PAID'
                      ? 'bg-green-500 text-white'
                      : 'bg-yellow-500 text-white'
                  }
                >
                  {latestPayment.paymentStatus}
                </Badge>
              </div>
              {latestPayment.paymentStatus === 'PENDING' && (
                <div className="mt-4 pt-4 border-t dark:border-gray-800">
                  <ManualPaymentUpdateButton 
                    storeSlug={storeSlug} 
                    onSuccess={handlePaymentSuccess} 
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              No payment history yet
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

