import React from 'react'
import { notFound } from 'next/navigation'
import { StoreThemeReset } from '@/components/store-theme-reset'
import { StorePaymentBanner } from '@/components/store-payment-banner'
import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { headers } from 'next/headers'

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // For demo mode: Always get tenant from request
  // The middleware sets the store slug header, and getTenantFromRequest always returns demo store
  const { tenant, storeSlug } = await getTenantFromRequest(true)

  // In demo mode, we should always have a tenant (demo store)
  // But add a fallback just in case
  if (!tenant || !storeSlug) {
    // Fallback to demo store
    const { getDemoStore } = await import('@/lib/demo-data')
    const demoStore = getDemoStore()
    if (demoStore) {
      // Use demo store as tenant
      const tenantConfig = {
        id: demoStore.id,
        storeName: demoStore.storeName,
        storeSlug: demoStore.storeSlug,
        dbName: 'demo_db',
        businessName: demoStore.businessName,
        customDomain: null,
        primaryColor: demoStore.primaryColor,
        logoUrl: demoStore.logoUrl,
        heroTitle: demoStore.heroTitle,
        heroSubtitle: demoStore.heroSubtitle,
        heroImageUrl: demoStore.heroImageUrl,
        refundPolicyUrl: demoStore.refundPolicyUrl,
        privacyPolicyUrl: demoStore.privacyPolicyUrl,
        termsUrl: demoStore.termsUrl,
        payhereMerchantId: null,
        payhereSecretId: null,
        storeEmail: null,
        storeEmailAppPassword: null,
        dbHost: null,
        dbPort: null,
        dbUser: null,
        dbPassword: null,
        isActive: demoStore.isActive,
        billingStatus: 'ACTIVE' as const,
        paymentDueDate: null,
      }
      // Continue with demo store
      const finalTenant = tenantConfig
      const finalStoreSlug = demoStore.storeSlug
      
      // Check if store is inactive due to payment
      const isPaymentOverdue = !finalTenant.isActive || 
        finalTenant.billingStatus === 'OVERDUE' ||
        (finalTenant.paymentDueDate && new Date(finalTenant.paymentDueDate) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000))

      if (isPaymentOverdue) {
        return (
          <StoreThemeReset>
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
              <StorePaymentBanner 
                storeSlug={finalStoreSlug} 
                primaryColor={finalTenant.primaryColor || '#3b82f6'} 
              />
            </div>
          </StoreThemeReset>
        )
      }

      const themeColor = finalTenant.primaryColor

      return (
        <StoreThemeReset>
          <div style={{ '--store-primary-color': themeColor } as React.CSSProperties}>
            {children}
          </div>
        </StoreThemeReset>
      )
    }
    notFound()
  }

  // Check if store is inactive due to payment (same logic as before)
  const isPaymentOverdue = !tenant.isActive || 
    tenant.billingStatus === 'OVERDUE' ||
    (tenant.paymentDueDate && new Date(tenant.paymentDueDate) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000))

  // Show payment banner if store is inactive - this applies to ALL pages
  if (isPaymentOverdue) {
    return (
      <StoreThemeReset>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
          <StorePaymentBanner 
            storeSlug={storeSlug} 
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

