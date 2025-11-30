import { NextRequest, NextResponse } from 'next/server'
import { getMainDb } from '@/lib/db/main'
import { getAdminSession } from '@/lib/utils/session'

export async function GET(request: NextRequest) {
  try {
    // Check admin authentication using the session utility
    const admin = await getAdminSession()

    if (!admin) {
      console.log('Admin session not found')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('Admin authenticated:', { id: admin.id, email: admin.email })

    const mainDb = getMainDb()

    // Always use raw SQL to ensure we get the data
    // Get all paid payments using raw SQL
    let allPayments: any[] = []
    try {
      console.log('Fetching payments using raw SQL...')
      
      // First, check all payment statuses
      const statusCheck = await mainDb.$queryRawUnsafe(`
        SELECT payment_status, COUNT(*) as count, SUM(amount) as total 
        FROM saas_payments 
        GROUP BY payment_status
      `) as any[]
      // Convert BigInt to number for logging (MySQL COUNT returns BigInt)
      const statusCheckSerialized = statusCheck.map((s: any) => ({
        payment_status: s.payment_status,
        count: typeof s.count === 'bigint' ? Number(s.count) : Number(s.count || 0),
        total: typeof s.total === 'bigint' 
          ? Number(s.total) 
          : (typeof s.total === 'object' && s.total !== null
            ? Number(s.total.toString())
            : Number(s.total || 0))
      }))
      console.log('Payment statuses in database:', statusCheckSerialized)
      
      // Get ALL payments first to see what we have
      const allRawPayments = await mainDb.$queryRawUnsafe(`
        SELECT 
          id, store_id, amount, order_count, billing_period_start, billing_period_end,
          payment_status, payment_method, payment_intent_id, paid_at, created_at, updated_at
        FROM saas_payments
        ORDER BY created_at DESC
      `) as any[]
      console.log('Total payments found in database:', allRawPayments.length)
      
      if (allRawPayments.length > 0) {
        // Convert BigInt/Decimal for safe logging
        const sample = allRawPayments[0]
        const sampleAmount = sample.amount
        let amountValue: number = 0
        if (typeof sampleAmount === 'bigint') {
          amountValue = Number(sampleAmount)
        } else if (typeof sampleAmount === 'object' && sampleAmount !== null) {
          amountValue = Number(sampleAmount.toString())
        } else if (typeof sampleAmount === 'string') {
          amountValue = parseFloat(sampleAmount)
        } else {
          amountValue = Number(sampleAmount) || 0
        }
        
        console.log('Sample payment from DB:', {
          id: sample.id,
          amount: amountValue,
          amountType: typeof sample.amount,
          payment_status: sample.payment_status,
          paid_at: sample.paid_at ? new Date(sample.paid_at).toISOString() : null,
        })
      }
      
      // Filter for PAID status (case-insensitive, trim whitespace)
      allPayments = allRawPayments
        .filter((p: any) => {
          const status = p.payment_status ? String(p.payment_status).trim().toUpperCase() : ''
          return status === 'PAID'
        })
        .map((p: any) => {
          // Convert amount properly
          let amount = 0
          if (p.amount !== null && p.amount !== undefined) {
            if (typeof p.amount === 'string') {
              amount = parseFloat(p.amount)
            } else if (typeof p.amount === 'object' && p.amount !== null) {
              // Handle Decimal type from MySQL
              amount = parseFloat(p.amount.toString())
            } else {
              amount = Number(p.amount)
            }
          }
          
          return {
            id: p.id,
            storeId: p.store_id,
            amount: amount,
            orderCount: Number(p.order_count) || 0,
            billingPeriodStart: p.billing_period_start,
            billingPeriodEnd: p.billing_period_end,
            paymentStatus: String(p.payment_status).trim(),
            paymentMethod: p.payment_method,
            paymentIntentId: p.payment_intent_id,
            paidAt: p.paid_at,
            createdAt: p.created_at,
            updatedAt: p.updated_at,
          }
        })
      
      console.log('Filtered PAID payments:', allPayments.length)
      if (allPayments.length > 0) {
        console.log('Sample mapped payment:', {
          id: allPayments[0].id,
          amount: allPayments[0].amount,
          amountType: typeof allPayments[0].amount,
          paidAt: allPayments[0].paidAt,
        })
      }
    } catch (error: any) {
      console.error('Error fetching payments:', error)
      // If table doesn't exist, return zero statistics
      if (error?.code === 'P2021' || error?.code === 'P2010' || error?.message?.includes('does not exist')) {
        console.log('SaasPayment table does not exist yet, returning zero statistics')
        return NextResponse.json({
          totalIncome: 0,
          currentMonthIncome: 0,
          lastMonthIncome: 0,
          totalPaidStores: 0,
          activeSubscriptions: 0,
          averagePayment: 0,
          totalPayments: 0,
          storesWithPaidStatus: 0,
          pendingAmount: 0,
          pendingPaymentsCount: 0,
        })
      }
      throw error
    }
    
    console.log('Final allPayments count:', allPayments.length)
    if (allPayments.length > 0) {
      console.log('Sample payment:', {
        id: allPayments[0].id,
        amount: allPayments[0].amount,
        amountType: typeof allPayments[0].amount,
        paidAt: allPayments[0].paidAt,
        paymentStatus: allPayments[0].paymentStatus,
      })
      console.log('All payment amounts:', allPayments.map(p => ({ id: p.id, amount: p.amount, type: typeof p.amount })))
    } else {
      console.warn('WARNING: No paid payments found!')
    }

    // Calculate statistics
    // Amount is already converted to number in the map function above
    let totalIncome = 0
    for (const payment of allPayments) {
      const amount = Number(payment.amount) || 0
      if (isNaN(amount)) {
        console.error('Invalid amount for payment:', payment.id, 'amount value:', payment.amount)
      } else {
        totalIncome += amount
      }
    }
    console.log('Total income calculated:', totalIncome, 'from', allPayments.length, 'payments')

    // Current month income
    const now = new Date()
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)
    console.log('Current month start:', currentMonthStart.toISOString())
    
    const currentMonthPayments = allPayments.filter((payment) => {
      if (!payment.paidAt) {
        console.log('Payment has no paidAt:', payment.id)
        return false
      }
      const paidDate = new Date(payment.paidAt)
      const isInCurrentMonth = paidDate >= currentMonthStart
      console.log('Payment date check:', {
        id: payment.id,
        paidAt: payment.paidAt,
        paidDate: paidDate.toISOString(),
        currentMonthStart: currentMonthStart.toISOString(),
        isInCurrentMonth
      })
      return isInCurrentMonth
    })
    
    console.log('Current month payments count:', currentMonthPayments.length)
    const currentMonthIncome = currentMonthPayments.reduce((sum, payment) => {
      const amount = Number(payment.amount) || 0
      return sum + amount
    }, 0)
    console.log('Current month income:', currentMonthIncome, 'from', currentMonthPayments.length, 'payments')

    // Last month income
    const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999)
    console.log('Last month range:', lastMonthStart.toISOString(), 'to', lastMonthEnd.toISOString())
    
    const lastMonthPayments = allPayments.filter((payment) => {
      if (!payment.paidAt) return false
      const paidDate = new Date(payment.paidAt)
      return paidDate >= lastMonthStart && paidDate <= lastMonthEnd
    })
    console.log('Last month payments count:', lastMonthPayments.length)
    
    const lastMonthIncome = lastMonthPayments.reduce((sum, payment) => {
      const amount = Number(payment.amount) || 0
      return sum + amount
    }, 0)
    console.log('Last month income:', lastMonthIncome, 'from', lastMonthPayments.length, 'payments')

    // Total paid stores (unique stores that have paid)
    const paidStoreIds = [...new Set(allPayments.map((p) => p.storeId))]
    const totalPaidStores = paidStoreIds.length

    // Stores with active subscriptions (paid in last 30 days)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    const recentPayments = allPayments.filter(
      (payment) => payment.paidAt && new Date(payment.paidAt) >= thirtyDaysAgo
    )
    const activeSubscriptions = [...new Set(recentPayments.map((p) => p.storeId))].length

    // Average payment amount
    const averagePayment = allPayments.length > 0 ? totalIncome / allPayments.length : 0

    // Total number of payments
    const totalPayments = allPayments.length

    // Get stores with billing status PAID
    let storesWithPaidStatus = 0
    try {
      storesWithPaidStatus = await mainDb.store.count({
        where: {
          billingStatus: 'PAID',
        },
      })
    } catch (error: any) {
      console.error('Error counting stores with paid status:', error)
      storesWithPaidStatus = 0
    }

    // Get pending payments using raw SQL
    let pendingPayments: any[] = []
    try {
      const rawPending = await mainDb.$queryRawUnsafe(`
        SELECT 
          id, store_id, amount, order_count, billing_period_start, billing_period_end,
          payment_status, payment_method, payment_intent_id, paid_at, created_at, updated_at
        FROM saas_payments 
        WHERE payment_status = 'PENDING'
      `) as any[]
      
      pendingPayments = rawPending.map((p: any) => {
        let amount = 0
        if (p.amount !== null && p.amount !== undefined) {
          if (typeof p.amount === 'string') {
            amount = parseFloat(p.amount)
          } else if (typeof p.amount === 'object' && p.amount !== null) {
            amount = parseFloat(p.amount.toString())
          } else {
            amount = Number(p.amount)
          }
        }
        
        return {
          id: p.id,
          storeId: p.store_id,
          amount: amount,
          orderCount: Number(p.order_count) || 0,
          billingPeriodStart: p.billing_period_start,
          billingPeriodEnd: p.billing_period_end,
          paymentStatus: String(p.payment_status).trim(),
          paymentMethod: p.payment_method,
          paymentIntentId: p.payment_intent_id,
          paidAt: p.paid_at,
          createdAt: p.created_at,
          updatedAt: p.updated_at,
        }
      })
      console.log('Pending payments found:', pendingPayments.length)
    } catch (sqlError: any) {
      console.error('Raw SQL query error for pending payments:', sqlError)
      pendingPayments = []
    }
    const pendingAmount = pendingPayments.reduce((sum, payment) => {
      const amount = Number(payment.amount) || 0
      return sum + amount
    }, 0)
    console.log('Pending amount:', pendingAmount, 'from', pendingPayments.length, 'payments')

    const result = {
      totalIncome,
      currentMonthIncome,
      lastMonthIncome,
      totalPaidStores,
      activeSubscriptions,
      averagePayment,
      totalPayments,
      storesWithPaidStatus,
      pendingAmount,
      pendingPaymentsCount: pendingPayments.length,
    }
    
    console.log('Final statistics result:', JSON.stringify(result, null, 2))
    
    return NextResponse.json(result)
  } catch (error: any) {
    console.error('Error fetching income statistics:', error)
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      meta: error.meta,
    })
    
    // Return zero statistics if table doesn't exist
    if (error?.code === 'P2021' || error?.code === 'P2010' || error?.message?.includes('does not exist')) {
      return NextResponse.json({
        totalIncome: 0,
        currentMonthIncome: 0,
        lastMonthIncome: 0,
        totalPaidStores: 0,
        activeSubscriptions: 0,
        averagePayment: 0,
        totalPayments: 0,
        storesWithPaidStatus: 0,
        pendingAmount: 0,
        pendingPaymentsCount: 0,
      })
    }
    
    return NextResponse.json(
      { error: error.message || 'Failed to fetch income statistics' },
      { status: 500 }
    )
  }
}

