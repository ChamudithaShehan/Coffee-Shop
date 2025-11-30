import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { randomUUID } from 'crypto'
import { addToCart, getCartItems, updateCartItem, removeFromCart } from '@/lib/demo-services/cart'
import { getDemoStore } from '@/lib/demo-data'

/**
 * GET /api/[storeSlug]/cart
 * Get cart items for the current session
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = (resolvedParams.storeSlug && resolvedParams.storeSlug.trim() !== '') 
      ? resolvedParams.storeSlug 
      : demoStore.storeSlug
    
    const cookieStore = await cookies()
    let sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

    // Create session if it doesn't exist
    if (!sessionId) {
      sessionId = randomUUID()
      cookieStore.set(`cart_session_${storeSlug}`, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    const items = getCartItems(sessionId)
    return NextResponse.json({ items })
  } catch (error: any) {
    console.error('Error fetching cart:', error)
    return NextResponse.json({ error: 'Failed to fetch cart' }, { status: 500 })
  }
}

/**
 * POST /api/[storeSlug]/cart
 * Add item to cart
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = (resolvedParams.storeSlug && resolvedParams.storeSlug.trim() !== '') 
      ? resolvedParams.storeSlug 
      : demoStore.storeSlug
    
    const cookieStore = await cookies()
    let sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

    // Create session if it doesn't exist
    if (!sessionId) {
      sessionId = randomUUID()
      cookieStore.set(`cart_session_${storeSlug}`, sessionId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      })
    }

    const body = await request.json()
    const { productId, quantity = 1 } = body

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const result = addToCart(sessionId, productId, quantity)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to add to cart' }, { status: 400 })
    }

    return NextResponse.json({ success: true, message: 'Item added to cart' })
  } catch (error: any) {
    console.error('Error adding to cart:', error)
    return NextResponse.json({ error: 'Failed to add to cart' }, { status: 500 })
  }
}

/**
 * PATCH /api/[storeSlug]/cart
 * Update cart item quantity
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = (resolvedParams.storeSlug && resolvedParams.storeSlug.trim() !== '') 
      ? resolvedParams.storeSlug 
      : demoStore.storeSlug
    
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

    if (!sessionId) {
      return NextResponse.json({ error: 'Cart session not found' }, { status: 404 })
    }

    const body = await request.json()
    const { productId, quantity } = body

    if (!productId || quantity === undefined) {
      return NextResponse.json({ error: 'Product ID and quantity are required' }, { status: 400 })
    }

    const result = updateCartItem(sessionId, productId, quantity)

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed to update cart' }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    console.error('Error updating cart:', error)
    return NextResponse.json({ error: 'Failed to update cart' }, { status: 500 })
  }
}

/**
 * DELETE /api/[storeSlug]/cart
 * Remove item from cart
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    // Use demo store slug if storeSlug is empty or undefined
    const demoStore = getDemoStore()
    const storeSlug = (resolvedParams.storeSlug && resolvedParams.storeSlug.trim() !== '') 
      ? resolvedParams.storeSlug 
      : demoStore.storeSlug
    
    const cookieStore = await cookies()
    const sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

    if (!sessionId) {
      return NextResponse.json({ error: 'Cart session not found' }, { status: 404 })
    }

    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
    }

    const result = removeFromCart(sessionId, productId)

    return NextResponse.json({ success: result.success })
  } catch (error: any) {
    console.error('Error removing from cart:', error)
    return NextResponse.json({ error: 'Failed to remove from cart' }, { status: 500 })
  }
}
