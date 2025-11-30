import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug, getTenantDatabase } from '@/lib/tenant'
import { sendInvoiceEmail } from '@/lib/utils/invoice-email'
import crypto from 'crypto'

/**
 * POST /api/[storeSlug]/payhere/notify
 * PayHere payment notification webhook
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

    if (!tenant.payhereMerchantId || !tenant.payhereSecretId) {
      return NextResponse.json({ error: 'PayHere not configured' }, { status: 400 })
    }

    // Get form data from PayHere
    const formData = await request.formData()
    const paymentData: any = {}
    
    for (const [key, value] of formData.entries()) {
      paymentData[key] = value.toString()
    }

    // Verify hash
    const receivedHash = paymentData.hash
    const merchantId = paymentData.merchant_id
    const orderId = paymentData.order_id
    const paymentId = paymentData.payment_id
    const payhereAmount = paymentData.payhere_amount
    const payhereCurrency = paymentData.payhere_currency
    const statusCode = paymentData.status_code
    const md5sig = paymentData.md5sig

    // Calculate hash for verification
    // Format: to_upper_case(md5(merchant_id + order_id + payhere_amount + payhere_currency + status_code + to_upper_case(md5(merchant_secret))))
    // First, hash the merchant_secret and convert to uppercase
    const secretHash = crypto.createHash('md5').update(tenant.payhereSecretId).digest('hex').toUpperCase()
    
    // Then build the hash string with the hashed secret
    const hashString = [
      merchantId,
      orderId,
      payhereAmount,
      payhereCurrency,
      statusCode,
      secretHash,
    ].join('')
    
    // Finally, hash the entire string and convert to uppercase
    const calculatedHash = crypto.createHash('md5').update(hashString).digest('hex').toUpperCase()

    // Verify hash matches
    if (calculatedHash !== md5sig) {
      console.error('PayHere hash verification failed', {
        calculated: calculatedHash,
        received: md5sig,
      })
      return NextResponse.json({ error: 'Hash verification failed' }, { status: 400 })
    }

    // Find order by order_number
    const db = getTenantDatabase(tenant)
    const orderResult = await db.$queryRawUnsafe(`
      SELECT * FROM orders WHERE order_number = ? LIMIT 1
    `, orderId) as any[]

    if (orderResult.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const order = orderResult[0]

    // Update order based on payment status
    // PayHere status codes: 2 = success, 0 = pending, -1 = canceled, -2 = failed, -3 = chargedback
    let paymentStatus = 'PENDING'
    let orderStatus = order.status

    if (statusCode === '2') {
      // Successful payment
      paymentStatus = 'PAID'
      orderStatus = 'PROCESSING'
    } else if (statusCode === '0') {
      // Pending at gateway
      paymentStatus = 'PENDING'
    } else if (statusCode === '-1') {
      // User cancelled
      paymentStatus = 'FAILED'
      orderStatus = 'CANCELLED'
    } else if (statusCode === '-2') {
      // Failed payment
      paymentStatus = 'FAILED'
      orderStatus = 'CANCELLED'
    } else if (statusCode === '-3') {
      // Chargedback / reversed
      paymentStatus = 'REFUNDED'
      orderStatus = 'CANCELLED'
    }

    // Update order
    await db.$queryRawUnsafe(`
      UPDATE orders SET
        payment_status = ?,
        status = ?,
        payment_intent_id = ?,
        updated_at = NOW()
      WHERE id = ?
    `, paymentStatus, orderStatus, paymentId || null, order.id)

    // Send invoice email if payment is successful
    if (statusCode === '2') {
      try {
        // Get customer details
        const customerResult = await db.$queryRawUnsafe(`
          SELECT * FROM customers WHERE id = ? LIMIT 1
        `, order.customer_id) as any[]
        
        if (customerResult.length > 0) {
          const customer = customerResult[0]
          
          // Get order items with product details
          const orderItemsResult = await db.$queryRawUnsafe(`
            SELECT oi.*, p.name as product_name, p.images as product_images
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
          `, order.id) as any[]
          
          const itemsWithDetails = orderItemsResult.map((item: any) => {
            // Handle images - can be JSON string, plain string, or array
            let images: string[] = []
            if (item.product_images) {
              if (typeof item.product_images === 'string') {
                try {
                  const parsed = JSON.parse(item.product_images)
                  images = Array.isArray(parsed) ? parsed : [item.product_images]
                } catch {
                  images = [item.product_images]
                }
              } else if (Array.isArray(item.product_images)) {
                images = item.product_images
              }
            }
            return {
              name: item.product_name || 'Product',
              quantity: item.quantity,
              price: Number(item.price),
              image: images.length > 0 ? images[0] : undefined,
            }
          })
          
          await sendInvoiceEmail(
            params.storeSlug,
            tenant,
            {
              orderNumber: order.order_number,
              orderId: order.id,
              createdAt: order.created_at,
              status: orderStatus,
              paymentStatus: paymentStatus,
              total: Number(order.total_amount),
              subtotal: Number(order.subtotal || order.total_amount),
              shipping: Number(order.shipping || 0),
            },
            {
              firstName: customer.first_name || '',
              lastName: customer.last_name || '',
              email: customer.email,
              phone: customer.phone || '',
              address: customer.address || order.shipping_address || '',
              city: customer.city || order.shipping_city || '',
              postalCode: customer.postal_code || order.shipping_postal_code || '',
              country: customer.country || order.shipping_country || '',
            },
            itemsWithDetails
          )
        }
      } catch (emailError) {
        // Log error but don't fail the webhook
        console.error('Failed to send invoice email after payment:', emailError)
      }
    }

    // Return success response to PayHere
    return NextResponse.json({ status: 'success' })
  } catch (error: any) {
    console.error('Error processing PayHere notification:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

