import React from 'react'
import { headers } from 'next/headers'
import { getTenantBySlug } from '@/lib/tenant'
import { notFound } from 'next/navigation'
import { StoreThemeReset } from '@/components/store-theme-reset'
import { StorePaymentBanner } from '@/components/store-payment-banner'

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { storeSlug: string }
}) {
  // Allow inactive stores to show payment message
  const tenant = await getTenantBySlug(params.storeSlug, true)

  if (!tenant) {
    notFound()
  }

  // Check if store is inactive due to payment (same logic as home page)
  const isPaymentOverdue = !tenant.isActive || 
    tenant.billingStatus === 'OVERDUE' ||
    (tenant.paymentDueDate && new Date(tenant.paymentDueDate) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000))

  // Show payment banner if store is inactive - this applies to ALL pages
  if (isPaymentOverdue) {
    return (
      <StoreThemeReset>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <StorePaymentBanner 
            storeSlug={params.storeSlug} 
            primaryColor={tenant.primaryColor || '#3b82f6'} 
          />
        </div>
      </StoreThemeReset>
    )
  }

  // Inject theme color as CSS variable
  const themeColor = tenant.primaryColor

  return (
    <StoreThemeReset>
      <div style={{ '--store-primary-color': themeColor } as React.CSSProperties}>
        {children}
      </div>
    </StoreThemeReset>
  )
}

