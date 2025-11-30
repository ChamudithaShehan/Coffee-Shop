'use server'

import { getMainDb } from '@/lib/db/main'

/**
 * Check and deactivate stores that haven't paid their SaaS fee after 3 days
 * This should be run periodically (e.g., via cron job or scheduled task)
 */
export async function checkAndDeactivateOverdueStores() {
  const mainDb = getMainDb()
  const now = new Date()
  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000)

  try {
    // Find stores with overdue payments (payment due date is more than 3 days ago)
    // and billing status is not PAID
    const overdueStores = await mainDb.store.findMany({
      where: {
        paymentDueDate: {
          lt: threeDaysAgo,
        },
        OR: [
          { billingStatus: 'PENDING' },
          { billingStatus: 'OVERDUE' },
          { billingStatus: null },
        ],
        isActive: true, // Only deactivate currently active stores
      },
    })

    if (overdueStores.length === 0) {
      console.log('No overdue stores to deactivate')
      return { deactivated: 0 }
    }

    // Deactivate overdue stores
    const result = await mainDb.store.updateMany({
      where: {
        id: {
          in: overdueStores.map((s) => s.id),
        },
      },
      data: {
        isActive: false,
        billingStatus: 'OVERDUE',
      },
    })

    console.log(`Deactivated ${result.count} stores due to overdue payment`)
    return { deactivated: result.count }
  } catch (error) {
    console.error('Error checking overdue stores:', error)
    return { deactivated: 0, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * Initialize billing for a new store
 */
export async function initializeStoreBilling(storeId: string) {
  const mainDb = getMainDb()
  const now = new Date()
  const nextBillingDate = new Date(now)
  nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
  
  const paymentDueDate = new Date(nextBillingDate)
  paymentDueDate.setDate(paymentDueDate.getDate() + 3)

  try {
    await mainDb.store.update({
      where: { id: storeId },
      data: {
        billingStatus: 'PENDING',
        nextBillingDate: nextBillingDate,
        paymentDueDate: paymentDueDate,
      },
    })
  } catch (error) {
    console.error('Error initializing store billing:', error)
  }
}

