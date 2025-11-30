import { headers } from 'next/headers'
import { TenantConfig } from '../tenant'

/**
 * Get tenant information from request headers (set by middleware)
 */
export async function getTenantFromHeaders(): Promise<TenantConfig | null> {
  const headersList = await headers()
  
  const tenantId = headersList.get('x-tenant-id')
  const tenantSlug = headersList.get('x-tenant-slug')
  const tenantDb = headersList.get('x-tenant-db')
  const tenantColor = headersList.get('x-tenant-color')
  const tenantName = headersList.get('x-tenant-name')

  if (!tenantId || !tenantSlug || !tenantDb) {
    return null
  }

  // Fetch full tenant config from database
  const { getTenantBySlug } = await import('../tenant')
  return await getTenantBySlug(tenantSlug)
}

