import { getTenantBySlug } from '@/lib/tenant'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BillingPaymentForm } from '@/components/billing-payment-form'
import { ManualPaymentUpdateButton } from '@/components/manual-payment-update-button'
import { PaymentCountdown } from '@/components/payment-countdown'
import { AlertCircle, CheckCircle, Clock, DollarSign, ShoppingCart } from 'lucide-react'
import { BillingClient } from '@/components/billing-client'

export default async function SellerBillingPage({
  params,
}: {
  params: { storeSlug: string }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)
  
  if (!tenant) {
    redirect('/dashboard')
  }
  
  // Calculate last month's date range
  const now = new Date()
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
  
  const billingPeriodStart = lastMonthStart
  const billingPeriodEnd = lastMonthEnd
  
  return (
    <BillingClient 
              storeSlug={params.storeSlug}
      storeId={tenant.id}
              billingPeriodStart={billingPeriodStart}
              billingPeriodEnd={billingPeriodEnd}
            />
  )
}

