import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getMainDb } from '@/lib/db/main'
import { getSellerSession } from '@/lib/utils/seller-session'

/**
 * POST /api/seller/[storeSlug]/billing/manual-update
 * Manual endpoint to update payment status (for testing/debugging)
 * This can be used if the webhook didn't fire or failed
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Check seller authentication
    const seller = await getSellerSession()
    if (!seller || seller.storeSlug !== params.storeSlug) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const mainDb = getMainDb()

    // Find the most recent pending payment
    const payment = await mainDb.saasPayment.findFirst({
      where: {
        storeId: tenant.id,
        paymentStatus: 'PENDING',
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!payment) {
      // Check if there's a recent payment that might have been paid
      const recentPayment = await mainDb.saasPayment.findFirst({
        where: {
          storeId: tenant.id,
        },
        orderBy: { createdAt: 'desc' },
      })

      if (recentPayment && recentPayment.paymentStatus === 'PAID') {
        return NextResponse.json({
          message: 'Payment already marked as PAID',
          payment: {
            id: recentPayment.id,
            status: recentPayment.paymentStatus,
            paidAt: recentPayment.paidAt,
          },
        })
      }

      return NextResponse.json({ error: 'No pending payment found' }, { status: 404 })
    }

    // Manually mark as paid (for testing)
    const nextBillingDate = new Date()
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
    
    const paymentDueDate = new Date(nextBillingDate)
    paymentDueDate.setDate(paymentDueDate.getDate() + 3)

    await mainDb.saasPayment.update({
      where: { id: payment.id },
      data: {
        paymentStatus: 'PAID',
        paidAt: new Date(),
      },
    })

    await mainDb.store.update({
      where: { id: tenant.id },
      data: {
        billingStatus: 'PAID',
        lastPaymentDate: new Date(),
        lastBillingDate: payment.billingPeriodStart,
        nextBillingDate: nextBillingDate,
        paymentDueDate: paymentDueDate,
        isActive: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Payment status updated manually',
      payment: {
        id: payment.id,
        status: 'PAID',
        paidAt: new Date(),
      },
    })
  } catch (error: any) {
    console.error('Error in manual payment update:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update payment' },
      { status: 500 }
    )
  }
}

