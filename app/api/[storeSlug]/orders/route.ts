import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createOrder, getOrderById } from '@/lib/demo-services/orders'
import { getCartItemsWithDetails, clearCart } from '@/lib/demo-services/cart'
import { getDemoStore } from '@/lib/demo-data'

/**
 * POST /api/[storeSlug]/orders
 * Create a new order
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
    const sessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value

    if (!sessionId) {
      return NextResponse.json({ error: 'Cart session not found' }, { status: 404 })
    }

    // Get cart items
    const cartItems = getCartItemsWithDetails(sessionId)

    if (cartItems.length === 0) {
      return NextResponse.json({ error: 'Cart is empty' }, { status: 400 })
    }

    const body = await request.json()
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      shippingCity,
      shippingPostalCode,
      shippingCountry,
      paymentMethod,
      subtotal,
      shipping,
      total,
    } = body

    // Validate required fields
    if (!customerName || !customerEmail || !shippingAddress || !shippingCity || !shippingPostalCode || !shippingCountry) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create order
    const order = createOrder({
      customerId: null, // For demo, we don't require customer accounts
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      shippingCity,
      shippingPostalCode,
      shippingCountry,
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
      })),
      subtotal,
      shipping,
      total,
      paymentMethod: paymentMethod || 'CREDIT_CARD',
    })

    // Clear cart after order creation
    clearCart(sessionId)

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.order_number,
      // For PayHere, return mock payment data (demo mode)
      paymentData: paymentMethod === 'payhere' ? {
        merchant_id: 'demo_merchant',
        order_id: order.order_number,
        amount: total,
        currency: 'USD',
        sandbox: true,
        hash: 'demo_hash',
      } : undefined,
    })
  } catch (error: any) {
    console.error('Error creating order:', error)
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 })
  }
}

/**
 * GET /api/[storeSlug]/orders/[orderId]
 * Get order details
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { storeSlug: string; orderId?: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const orderId = params.orderId || searchParams.get('orderId')

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    const order = getOrderById(orderId)

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    return NextResponse.json({ order })
  } catch (error: any) {
    console.error('Error fetching order:', error)
    return NextResponse.json({ error: 'Failed to fetch order' }, { status: 500 })
  }
}
