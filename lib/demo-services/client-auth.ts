/**
 * Client-Side Auth Service
 * Uses localStorage/cookies for customer authentication
 */

import { DEMO_CUSTOMERS } from '../demo-data'
import { getOrCreateSession, clearSession, setSession, getSession } from './session'

export interface CustomerSession {
  id: string
  email: string
  name: string
  storeSlug: string
}

/**
 * Login customer (demo mode - always succeeds)
 */
export function loginCustomer(storeSlug: string, email: string, password: string): { success: boolean, customerId?: string, error?: string } {
  // Find customer by email or use first demo customer
  let customer = DEMO_CUSTOMERS.find(c => c.email.toLowerCase() === email.toLowerCase())
  
  if (!customer) {
    // For demo, use first customer
    customer = DEMO_CUSTOMERS[0]
  }

  // Create session
  const sessionId = getOrCreateSession(storeSlug, 'customer')
  const key = `customer_session_${sessionId}`
  
  if (typeof window !== 'undefined') {
    const sessionData: CustomerSession = {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      storeSlug,
    }
    localStorage.setItem(key, JSON.stringify(sessionData))
    
    // Also set cookie for server-side compatibility
    const cookieName = `customer-token-${storeSlug}`
    const cookieValue = `demo-customer-${customer.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    document.cookie = `${cookieName}=${cookieValue};expires=${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString()};path=/;SameSite=Lax`
  }

  return {
    success: true,
    customerId: customer.id,
  }
}

/**
 * Register customer (demo mode - always succeeds)
 */
export function registerCustomer(storeSlug: string, data: {
  name: string
  email: string
  password: string
  phone?: string
}): { success: boolean, customerId?: string, error?: string } {
  // For demo, create a new customer ID
  const customerId = `cust-new-${Date.now()}`
  
  // Create session
  const sessionId = getOrCreateSession(storeSlug, 'customer')
  const key = `customer_session_${sessionId}`
  
  if (typeof window !== 'undefined') {
    const sessionData: CustomerSession = {
      id: customerId,
      email: data.email,
      name: data.name,
      storeSlug,
    }
    localStorage.setItem(key, JSON.stringify(sessionData))
    
    // Also set cookie for server-side compatibility
    const cookieName = `customer-token-${storeSlug}`
    const cookieValue = `demo-customer-${customerId}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    document.cookie = `${cookieName}=${cookieValue};expires=${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString()};path=/;SameSite=Lax`
  }

  return {
    success: true,
    customerId,
  }
}

/**
 * Get current customer session
 */
export function getCustomerSession(storeSlug: string): CustomerSession | null {
  if (typeof window === 'undefined') {
    return null
  }

  const sessionId = getSession(storeSlug, 'customer')
  if (!sessionId) {
    return null
  }

  const key = `customer_session_${sessionId}`
  const stored = localStorage.getItem(key)
  
  if (!stored) {
    return null
  }

  try {
    return JSON.parse(stored) as CustomerSession
  } catch {
    return null
  }
}

/**
 * Logout customer
 */
export function logoutCustomer(storeSlug: string): void {
  clearSession(storeSlug, 'customer')
  
  if (typeof window !== 'undefined') {
    // Clear localStorage session data
    const sessionId = getSession(storeSlug, 'customer')
    if (sessionId) {
      const key = `customer_session_${sessionId}`
      localStorage.removeItem(key)
    }
    
    // Clear cookie
    const cookieName = `customer-token-${storeSlug}`
    document.cookie = `${cookieName}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`
  }
}

/**
 * Check if customer is logged in
 */
export function isCustomerLoggedIn(storeSlug: string): boolean {
  return getCustomerSession(storeSlug) !== null
}

