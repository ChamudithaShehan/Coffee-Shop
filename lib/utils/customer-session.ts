import { cookies } from 'next/headers'
import { getDemoCustomers, getDemoCustomerById } from '@/lib/demo-data'

export interface CustomerSession {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  storeSlug: string
}

/**
 * Get current customer session from cookie (demo mode)
 * For demo purposes, we'll check if there's a customer token in cookies
 * and return a matching demo customer if found
 */
export async function getCustomerSession(storeSlug: string): Promise<CustomerSession | null> {
  try {
    const cookieStore = await cookies()
    const customerToken = cookieStore.get(`customer-token-${storeSlug}`)?.value

    if (!customerToken) {
      return null
    }

    // Extract customer ID from token (format: demo-customer-{customerId}-{uuid})
    const tokenParts = customerToken.split('-')
    if (tokenParts.length < 3 || tokenParts[0] !== 'demo' || tokenParts[1] !== 'customer') {
      return null
    }

    const customerId = tokenParts[2]

    // Find customer in demo data
    const customer = getDemoCustomerById(customerId)

    if (!customer) {
      return null
    }

    // Parse name into first and last name
    const nameParts = customer.name.split(' ')
    const firstName = nameParts[0] || null
    const lastName = nameParts.slice(1).join(' ') || null

    return {
      id: customer.id,
      email: customer.email,
      firstName,
      lastName,
      storeSlug,
    }
  } catch (error) {
    console.error('Customer session error:', error)
    return null
  }
}

