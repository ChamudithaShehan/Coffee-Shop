/**
 * Helper utilities for tenant lookup
 * These can be used in pages (Node.js runtime) but NOT in middleware (Edge runtime)
 */

import { getTenantBySlug, getTenantByDomain, TenantConfig } from '../tenant'

/**
 * Get tenant from request headers (set by middleware)
 * Priority: domain > slug
 * Use this in page components to get tenant info
 * For demo: Always returns demo store
 */
export async function getTenantFromRequest(allowInactive: boolean = false): Promise<{
  tenant: TenantConfig | null
  storeSlug: string | null
}> {
  const { headers } = await import('next/headers')
  const headersList = await headers()
  
  const host = headersList.get('host') || ''
  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'braintisa.com'
  
  const lookupType = headersList.get('x-tenant-lookup-type') as 'slug' | 'domain' | null
  const storeSlug = headersList.get('x-store-slug')
  const customDomain = headersList.get('x-custom-domain')

  // For demo: Always return demo store
  // Priority: domain lookup first (for custom domains)
  if (lookupType === 'domain' && customDomain) {
    const tenant = await getTenantByDomain(customDomain, allowInactive)
    if (tenant) {
      return { tenant, storeSlug: tenant.storeSlug }
    }
  }

  // Fallback to slug lookup
  if (lookupType === 'slug' && storeSlug) {
    const tenant = await getTenantBySlug(storeSlug, allowInactive)
    if (tenant) {
      return { tenant, storeSlug: tenant.storeSlug }
    }
  }

  // Try to get domain from host header as fallback
  if (host !== mainDomain) {
    const tenant = await getTenantByDomain(host, allowInactive)
    if (tenant) {
      return { tenant, storeSlug: tenant.storeSlug }
    }
  }

  // For demo mode: Always return demo store if nothing else matches
  // This ensures the demo store is always available
  const { getDemoStore } = await import('../demo-data')
  const demoStore = getDemoStore()
  
  // Always return demo store - never return null
  // Convert demo store to TenantConfig format
  const tenant: TenantConfig = {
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
    billingStatus: 'ACTIVE',
    paymentDueDate: null,
  }
  return { tenant, storeSlug: demoStore.storeSlug }
}

