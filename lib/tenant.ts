import { getDemoStore, DEMO_STORE } from './demo-data'

export interface TenantConfig {
  id: string
  storeName: string
  storeSlug: string
  dbName: string
  businessName: string | null
  customDomain: string | null
  primaryColor: string
  logoUrl: string | null
  heroTitle: string | null
  heroSubtitle: string | null
  heroImageUrl: string | null
  refundPolicyUrl: string | null
  privacyPolicyUrl: string | null
  termsUrl: string | null
  payhereMerchantId: string | null
  payhereSecretId: string | null
  storeEmail: string | null
  storeEmailAppPassword: string | null
  dbHost: string | null
  dbPort: number | null
  dbUser: string | null
  dbPassword: string | null
  isActive: boolean
  billingStatus: string | null
  paymentDueDate: Date | null
}

/**
 * Get tenant configuration by store slug
 * Returns demo store for any slug or empty string (root)
 */
export async function getTenantBySlug(slug: string, allowInactive: boolean = false): Promise<TenantConfig | null> {
  // For demo: return demo store for any slug, empty string, or 'coffee-shop'
  if (!slug || slug === 'coffee-shop' || slug === '') {
    const demoStore = getDemoStore()
    return {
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
  }
  return null
}

/**
 * Get tenant configuration by custom domain
 * Returns demo store for any domain
 */
export async function getTenantByDomain(domain: string, allowInactive: boolean = false): Promise<TenantConfig | null> {
  // For demo: return demo store for any domain
  const demoStore = getDemoStore()
  return {
    id: demoStore.id,
    storeName: demoStore.storeName,
    storeSlug: demoStore.storeSlug,
    dbName: 'demo_db',
    businessName: demoStore.businessName,
    customDomain: domain,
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
}

/**
 * Get tenant database client
 * Returns null for demo (no database needed)
 */
export function getTenantDatabase(tenant: TenantConfig): any {
  // Return null for demo - no database needed
  return null
}

