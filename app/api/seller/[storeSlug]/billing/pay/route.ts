import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getMainDb } from '@/lib/db/main'
import { getSellerSession } from '@/lib/utils/seller-session'
import { randomUUID } from 'crypto'
import crypto from 'crypto'
import { z } from 'zod'

const payBillingSchema = z.object({
  storeId: z.string(),
  amount: z.number().min(0),
  orderCount: z.number().int().min(0),
  billingPeriodStart: z.string(),
  billingPeriodEnd: z.string(),
})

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

    const body = await request.json()
    const validatedData = payBillingSchema.parse(body)

    // Get tenant
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Verify store ID matches
    if (tenant.id !== validatedData.storeId) {
      return NextResponse.json({ error: 'Invalid store' }, { status: 400 })
    }

    // Get SaaS PayHere credentials from environment
    const saasMerchantId = process.env.SAAS_PAYHERE_MERCHANT_ID
    const saasSecretId = process.env.SAAS_PAYHERE_SECRET_ID

    if (!saasMerchantId || !saasSecretId) {
      return NextResponse.json(
        { error: 'SaaS payment gateway not configured' },
        { status: 500 }
      )
    }

    const mainDb = getMainDb()

    // Create payment record
    const paymentId = randomUUID()
    const paymentNumber = `SAAS-${Date.now()}-${Math.random().toString(36).substring(2, 9).toUpperCase()}`

    await mainDb.saasPayment.create({
      data: {
        id: paymentId,
        storeId: validatedData.storeId,
        amount: validatedData.amount,
        orderCount: validatedData.orderCount,
        billingPeriodStart: new Date(validatedData.billingPeriodStart),
        billingPeriodEnd: new Date(validatedData.billingPeriodEnd),
        paymentStatus: 'PENDING',
      },
    })

    // Generate PayHere payment data
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const amountFormatted = validatedData.amount.toFixed(2)
    
    // Generate hash for PayHere
    const secretHash = crypto.createHash('md5').update(saasSecretId).digest('hex').toUpperCase()
    const hashString = [
      saasMerchantId,
      paymentNumber,
      amountFormatted,
      'LKR',
      secretHash,
    ].join('')
    const hash = crypto.createHash('md5').update(hashString).digest('hex').toUpperCase()

    const isSandbox = process.env.SAAS_PAYHERE_MODE !== 'production'

    const paymentData = {
      sandbox: isSandbox,
      merchant_id: saasMerchantId,
      return_url: `${baseUrl}/seller/${params.storeSlug}/billing?payment=success`,
      cancel_url: `${baseUrl}/seller/${params.storeSlug}/billing?payment=cancelled`,
      notify_url: `${baseUrl}/api/seller/${params.storeSlug}/billing/notify`,
      order_id: paymentNumber,
      items: `SaaS Subscription Fee - ${validatedData.orderCount} orders`,
      currency: 'LKR',
      amount: amountFormatted,
      first_name: seller.name || 'Seller',
      last_name: '',
      email: seller.email,
      phone: '',
      address: '',
      city: '',
      country: 'Sri Lanka',
      hash: hash,
    }

    return NextResponse.json({
      success: true,
      paymentId,
      paymentData,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating SaaS payment:', error)
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    )
  }
}

