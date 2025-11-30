/**
 * Client-Side Billing Service
 * Uses demo data and localStorage for billing information
 */

import { DEMO_ORDERS, DEMO_STORE } from '../demo-data'

export interface BillingInfo {
  billingStatus: 'PAID' | 'PENDING' | 'OVERDUE'
  lastBillingDate: Date | null
  nextBillingDate: Date | null
  lastPaymentDate: Date | null
  paymentDueDate: Date | null
  isActive: boolean
}

export interface PaymentRecord {
  id: string
  storeId: string
  amount: number
  orderCount: number
  billingPeriodStart: Date
  billingPeriodEnd: Date
  paymentStatus: 'PAID' | 'PENDING'
  paidAt: Date | null
  createdAt: Date
}

// Storage key for billing info
function getBillingStorageKey(storeSlug: string): string {
  return `billing_info_${storeSlug}`
}

// Storage key for payment history
function getPaymentsStorageKey(storeSlug: string): string {
  return `billing_payments_${storeSlug}`
}

/**
 * Get billing information for a store
 */
export function getBillingInfo(storeSlug: string): BillingInfo {
  // Default billing info
  const now = new Date()
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
  const nextBillingDate = new Date(now.getFullYear(), now.getMonth() + 1, 1)
  const paymentDueDate = new Date(now.getFullYear(), now.getMonth(), 4) // 3 days after billing date

  const defaultBilling: BillingInfo = {
    billingStatus: 'PAID',
    lastBillingDate: lastMonthStart,
    nextBillingDate: nextBillingDate,
    lastPaymentDate: new Date(now.getFullYear(), now.getMonth() - 1, 5),
    paymentDueDate: paymentDueDate,
    isActive: true,
  }

  if (typeof window === 'undefined') {
    return defaultBilling
  }

  const stored = localStorage.getItem(getBillingStorageKey(storeSlug))
  if (stored) {
    try {
      const parsed = JSON.parse(stored)
      return {
        ...defaultBilling,
        ...parsed,
        lastBillingDate: parsed.lastBillingDate ? new Date(parsed.lastBillingDate) : null,
        nextBillingDate: parsed.nextBillingDate ? new Date(parsed.nextBillingDate) : null,
        lastPaymentDate: parsed.lastPaymentDate ? new Date(parsed.lastPaymentDate) : null,
        paymentDueDate: parsed.paymentDueDate ? new Date(parsed.paymentDueDate) : null,
      }
    } catch (e) {
      console.error('Error parsing billing info:', e)
    }
  }

  return defaultBilling
}

/**
 * Save billing information
 */
export function saveBillingInfo(storeSlug: string, info: BillingInfo): void {
  if (typeof window === 'undefined') {
    return
  }

  localStorage.setItem(getBillingStorageKey(storeSlug), JSON.stringify(info))
}

/**
 * Get order count from last month
 */
export function getLastMonthOrderCount(): number {
  const now = new Date()
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

  return DEMO_ORDERS.filter(order => {
    const orderDate = order.created_at
    return orderDate >= lastMonthStart && orderDate <= lastMonthEnd
  }).length
}

/**
 * Calculate monthly fee (order count * 50, minimum 50)
 */
export function calculateMonthlyFee(orderCount: number): number {
  return Math.max(orderCount * 50, 50)
}

/**
 * Get payment history
 */
export function getPaymentHistory(storeSlug: string): PaymentRecord[] {
  if (typeof window === 'undefined') {
    return []
  }

  const stored = localStorage.getItem(getPaymentsStorageKey(storeSlug))
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as PaymentRecord[]
      return parsed.map(p => ({
        ...p,
        billingPeriodStart: new Date(p.billingPeriodStart),
        billingPeriodEnd: new Date(p.billingPeriodEnd),
        paidAt: p.paidAt ? new Date(p.paidAt) : null,
        createdAt: new Date(p.createdAt),
      }))
    } catch (e) {
      console.error('Error parsing payment history:', e)
    }
  }

  // Return empty array if no payments
  return []
}

/**
 * Add a payment record
 */
export function addPaymentRecord(storeSlug: string, payment: Omit<PaymentRecord, 'id' | 'createdAt'>): PaymentRecord {
  if (typeof window === 'undefined') {
    throw new Error('Client-side only')
  }

  const newPayment: PaymentRecord = {
    ...payment,
    id: `payment-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    createdAt: new Date(),
  }

  const existing = getPaymentHistory(storeSlug)
  existing.unshift(newPayment) // Add to beginning
  localStorage.setItem(getPaymentsStorageKey(storeSlug), JSON.stringify(existing))

  // Update billing info
  const billingInfo = getBillingInfo(storeSlug)
  billingInfo.billingStatus = 'PAID'
  billingInfo.lastPaymentDate = new Date()
  billingInfo.isActive = true
  saveBillingInfo(storeSlug, billingInfo)

  return newPayment
}

/**
 * Get latest payment record
 */
export function getLatestPayment(storeSlug: string): PaymentRecord | null {
  const history = getPaymentHistory(storeSlug)
  return history.length > 0 ? history[0] : null
}

