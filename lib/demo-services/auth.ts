/**
 * In-Memory Auth Service
 * Mock authentication for demo purposes
 */

import { DEMO_CUSTOMERS } from '../demo-data'

// In-memory storage for sessions
const customerSessions = new Map<string, { customerId: string, email: string, name: string }>()
const sellerSessions = new Map<string, { sellerId: string, storeSlug: string, email: string }>()

/**
 * Customer Authentication
 */
export function loginCustomer(email: string, password: string): { success: boolean, customerId?: string, sessionId?: string, error?: string } {
  // Mock: Always succeed for demo
  // Find customer by email or create a new one
  let customer = DEMO_CUSTOMERS.find(c => c.email === email)
  
  if (!customer) {
    // For demo, we'll just use the first customer
    customer = DEMO_CUSTOMERS[0]
  }

  const sessionId = `customer-session-${Date.now()}-${Math.random()}`
  customerSessions.set(sessionId, {
    customerId: customer.id,
    email: customer.email,
    name: customer.name,
  })

  return {
    success: true,
    customerId: customer.id,
    sessionId,
  }
}

export function registerCustomer(data: {
  name: string
  email: string
  password: string
  phone?: string
}): { success: boolean, customerId?: string, sessionId?: string, error?: string } {
  // Mock: Always succeed for demo
  const customerId = `cust-new-${Date.now()}`
  const sessionId = `customer-session-${Date.now()}-${Math.random()}`

  customerSessions.set(sessionId, {
    customerId,
    email: data.email,
    name: data.name,
  })

  return {
    success: true,
    customerId,
    sessionId,
  }
}

export function getCustomerFromSession(sessionId: string): { customerId: string, email: string, name: string } | null {
  return customerSessions.get(sessionId) || null
}

export function logoutCustomer(sessionId: string): void {
  customerSessions.delete(sessionId)
}

/**
 * Seller Authentication
 */
export function loginSeller(email: string, password: string): { success: boolean, sellerId?: string, storeSlug?: string, sessionId?: string, error?: string } {
  // Mock: Always succeed for demo
  const sessionId = `seller-session-${Date.now()}-${Math.random()}`
  sellerSessions.set(sessionId, {
    sellerId: 'seller-1',
    storeSlug: 'coffee-shop',
    email: email,
  })

  return {
    success: true,
    sellerId: 'seller-1',
    storeSlug: 'coffee-shop',
    sessionId,
  }
}

export function getSellerFromSession(sessionId: string): { sellerId: string, storeSlug: string, email: string } | null {
  return sellerSessions.get(sessionId) || null
}

export function logoutSeller(sessionId: string): void {
  sellerSessions.delete(sessionId)
}

/**
 * Admin Authentication
 */
export function loginAdmin(email: string, password: string): { success: boolean, adminId?: string, sessionId?: string, error?: string } {
  // Mock: Always succeed for demo
  const sessionId = `admin-session-${Date.now()}-${Math.random()}`
  return {
    success: true,
    adminId: 'admin-1',
    sessionId,
  }
}

export function getAdminFromSession(sessionId: string): { adminId: string } | null {
  // Mock: Always return admin for demo
  return { adminId: 'admin-1' }
}

export function logoutAdmin(sessionId: string): void {
  // Mock: No-op
}

