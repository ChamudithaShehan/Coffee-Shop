import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { randomUUID } from 'crypto'
import { addToWishlist, removeFromWishlist, getWishlistItems } from '@/lib/demo-services/wishlist'
import { getDemoStore } from '@/lib/demo-data'

/**
 * GET /api/[storeSlug]/wishlist
 * Get wishlist items for the current session
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = params.storeSlug || demoStore.storeSlug
    
    const cookieStore = await cookies()
    let sessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value

    // Create session if it doesn't exist
    if (!sessionId) {
      sessionId = randomUUID()
      cookieStore.set(`wishlist_session_${storeSlug}`, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    const items = getWishlistItems(sessionId)
    return NextResponse.json({ items })
  } catch (error: any) {
    console.error('Error fetching wishlist:', error)
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 })
  }
}

/**
 * POST /api/[storeSlug]/wishlist
 * Add item to wishlist
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = params.storeSlug || demoStore.storeSlug
    
    const cookieStore = await cookies()
    let sessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value

    // Create session if it doesn't exist
    if (!sessionId) {
      sessionId = randomUUID()
      cookieStore.set(`wishlist_session_${storeSlug}`, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    const body = await request.json()
    const { productId } = body

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const result = addToWishlist(sessionId, productId)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to add to wishlist' }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Item added to wishlist' })
  } catch (error: any) {
    console.error('Error adding to wishlist:', error)
    return NextResponse.json({ error: 'Failed to add to wishlist' }, { status: 500 })
  }
}

/**
 * DELETE /api/[storeSlug]/wishlist
 * Remove item from wishlist
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = params.storeSlug || demoStore.storeSlug
    
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value

    if (!sessionId) {
      return NextResponse.json({ error: 'Wishlist session not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const result = removeFromWishlist(sessionId, productId)

    return NextResponse.json({ success: result.success })
  } catch (error: any) {
    console.error('Error removing from wishlist:', error)
    return NextResponse.json({ error: 'Failed to remove from wishlist' }, { status: 500 })
  }
}
