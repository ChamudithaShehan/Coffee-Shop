import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug, getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'

// POST - Add/Update reply to a review (seller only)
export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string; reviewId: string } }
) {
  try {
    // Check seller authentication
    const seller = await getSellerSession()

    if (!seller) {
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
    }

    // Verify seller has access to this store
    if (seller.storeSlug !== params.storeSlug) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 })
    }

    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    const body = await request.json()
    const { reply } = body

    if (!reply || !reply.trim()) {
      return NextResponse.json({ error: 'Reply is required' }, { status: 400 })
    }

    if (reply.length > 1000) {
      return NextResponse.json({ error: 'Reply must be 1000 characters or less' }, { status: 400 })
    }

    const db = getTenantDatabase(tenant)

    // Check if review exists
    const reviews = await db.$queryRawUnsafe(`
      SELECT id FROM reviews WHERE id = ? LIMIT 1
    `, params.reviewId) as any[]

    if (reviews.length === 0) {
      return NextResponse.json({ error: 'Review not found' }, { status: 404 })
    }

    // Update review with reply
    await db.$queryRawUnsafe(`
      UPDATE reviews 
      SET reply = ?, reply_created_at = NOW(), updated_at = NOW()
      WHERE id = ?
    `, reply.trim(), params.reviewId)

    return NextResponse.json({ 
      message: 'Reply added successfully',
    })
  } catch (error: any) {
    console.error('Error adding reply:', error)
    if (error?.code === 'P2010' && error?.meta?.code === '1146') {
      return NextResponse.json({ error: 'Reviews feature not available' }, { status: 503 })
    }
    return NextResponse.json({ error: 'Failed to add reply' }, { status: 500 })
  }
}

