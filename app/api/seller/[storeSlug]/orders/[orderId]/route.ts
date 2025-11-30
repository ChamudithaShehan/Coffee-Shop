import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { z } from 'zod'

const updateOrderSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).optional(),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { storeSlug: string; orderId: string } }
) {
  try {
    // Check seller authentication
    const session = await getSellerSession()
    if (!session || session.storeSlug !== params.storeSlug) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get tenant
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Parse request body
    const body = await request.json()
    const validatedData = updateOrderSchema.parse(body)

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Fetch current order to check payment method
    const orders = await db.$queryRaw<Array<{
      payment_method: string | null
      payment_status: string
    }>>`
      SELECT payment_method, payment_status FROM orders WHERE id = ${params.orderId} LIMIT 1
    `.catch(() => [])

    if (orders.length === 0) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    const order = orders[0]
    const isCOD = order.payment_method === 'CASH_ON_DELIVERY'

    // Build update query
    let updateFields: string[] = []
    let updateValues: any[] = []

    // Update order status
    if (validatedData.status) {
      updateFields.push('status = ?')
      updateValues.push(validatedData.status)

      // Auto-update payment status for COD orders when delivered
      if (isCOD && validatedData.status === 'DELIVERED' && order.payment_status === 'PENDING') {
        updateFields.push('payment_status = ?')
        updateValues.push('PAID')
      }
    }

    // Update payment status (manual override)
    if (validatedData.paymentStatus) {
      // Only allow payment status update for COD orders
      if (isCOD) {
        updateFields.push('payment_status = ?')
        updateValues.push(validatedData.paymentStatus)
      } else {
        return NextResponse.json(
          { error: 'Payment status can only be updated for Cash on Delivery orders' },
          { status: 400 }
        )
      }
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updateFields.push('updated_at = NOW()')
    updateValues.push(params.orderId)

    // Execute update
    await db.$executeRawUnsafe(
      `UPDATE orders SET ${updateFields.join(', ')} WHERE id = ?`,
      ...updateValues
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}


