import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getMainDb } from '@/lib/db/main'
import crypto from 'crypto'

/**
 * POST /api/seller/[storeSlug]/billing/notify
 * PayHere payment notification webhook for SaaS billing
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Get SaaS PayHere credentials from environment
    const saasMerchantId = process.env.SAAS_PAYHERE_MERCHANT_ID
    const saasSecretId = process.env.SAAS_PAYHERE_SECRET_ID

    if (!saasMerchantId || !saasSecretId) {
      return NextResponse.json({ error: 'SaaS payment gateway not configured' }, { status: 500 })
    }

    // Get form data from PayHere
    const formData = await request.formData()
    const paymentData: any = {}
    
    for (const [key, value] of formData.entries()) {
      paymentData[key] = value.toString()
    }

    // Verify hash
    const merchantId = paymentData.merchant_id
    const orderId = paymentData.order_id
    const paymentId = paymentData.payment_id
    const payhereAmount = paymentData.payhere_amount
    const payhereCurrency = paymentData.payhere_currency
    const statusCode = paymentData.status_code
    const md5sig = paymentData.md5sig

    // Calculate hash for verification
    const secretHash = crypto.createHash('md5').update(saasSecretId).digest('hex').toUpperCase()
    const hashString = [
      merchantId,
      orderId,
      payhereAmount,
      payhereCurrency,
      statusCode,
      secretHash,
    ].join('')
    const calculatedHash = crypto.createHash('md5').update(hashString).digest('hex').toUpperCase()

    // Verify hash matches
    if (calculatedHash !== md5sig) {
      console.error('PayHere SaaS billing hash verification failed', {
        calculated: calculatedHash,
        received: md5sig,
      })
      return NextResponse.json({ error: 'Hash verification failed' }, { status: 400 })
    }

    const mainDb = getMainDb()

    // Log received payment data for debugging
    console.log('PayHere SaaS billing notification received:', {
      storeSlug: params.storeSlug,
      orderId,
      paymentId,
      statusCode,
      amount: payhereAmount,
    })

    // Find payment by order_id (payment number) - the orderId from PayHere contains our payment number
    // We'll find the most recent pending payment for this store
    // Also check if payment was already processed (to handle duplicate notifications)
    const payment = await mainDb.saasPayment.findFirst({
      where: {
        storeId: tenant.id,
        OR: [
          { paymentStatus: 'PENDING' },
          { paymentIntentId: paymentId }, // Also check by payment intent ID if already processed
        ],
      },
      orderBy: { createdAt: 'desc' },
    })

    if (!payment) {
      console.error('Payment not found for store:', tenant.id, 'orderId:', orderId, 'paymentId:', paymentId)
      return NextResponse.json({ error: 'Payment not found' }, { status: 404 })
    }

    // Update payment
    let paymentStatus = 'PENDING'
    if (statusCode === '2') {
      paymentStatus = 'PAID'
    } else if (statusCode === '-1' || statusCode === '-2') {
      paymentStatus = 'FAILED'
    }

    console.log('Updating payment:', {
      paymentId: payment.id,
      currentStatus: payment.paymentStatus,
      newStatus: paymentStatus,
      statusCode,
    })

    await mainDb.saasPayment.update({
      where: { id: payment.id },
      data: {
        paymentStatus,
        paymentIntentId: paymentId || null,
        paidAt: statusCode === '2' ? new Date() : null,
      },
    })

    // If payment successful, update store billing status
    if (statusCode === '2') {
      const nextBillingDate = new Date()
      nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
      
      const paymentDueDate = new Date(nextBillingDate)
      paymentDueDate.setDate(paymentDueDate.getDate() + 3)

      console.log('Updating store billing status to PAID for store:', tenant.id)

      await mainDb.store.update({
        where: { id: tenant.id },
        data: {
          billingStatus: 'PAID',
          lastPaymentDate: new Date(),
          lastBillingDate: payment.billingPeriodStart,
          nextBillingDate: nextBillingDate,
          paymentDueDate: paymentDueDate,
          isActive: true, // Reactivate store if it was deactivated
        },
      })

      console.log('Store billing status updated successfully')
    }

    // Return success response to PayHere
    return NextResponse.json({ status: 'success' })
  } catch (error: any) {
    console.error('Error processing SaaS billing notification:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

