/**
 * In-Memory Orders Service
 * Stores orders in memory
 */

import { DEMO_ORDERS, DEMO_PRODUCTS, type DemoOrder, type DemoOrderItem } from '../demo-data'

// In-memory storage for new orders (in addition to demo orders)
const orderStorage = new Map<string, DemoOrder>()

// Initialize with demo orders
DEMO_ORDERS.forEach(order => {
  orderStorage.set(order.id, order)
})

let orderCounter = DEMO_ORDERS.length + 1

/**
 * Create a new order
 */
export function createOrder(orderData: {
  customerId?: string | null
  customerName: string
  customerEmail: string
  customerPhone?: string | null
  shippingAddress: string
  shippingCity: string
  shippingPostalCode: string
  shippingCountry: string
  items: Array<{ productId: string, quantity: number, price: number }>
  subtotal: number
  shipping: number
  total: number
  paymentMethod: string
}): DemoOrder {
  const orderId = `order-${orderCounter++}`
  const orderNumber = `ORD-2024-${String(orderCounter).padStart(3, '0')}`
  
  const items: DemoOrderItem[] = orderData.items.map((item, idx) => {
    const product = DEMO_PRODUCTS.find(p => p.id === item.productId)
    return {
      id: `item-${orderId}-${idx}`,
      order_id: orderId,
      product_id: item.productId,
      product_name: product?.name || 'Unknown Product',
      quantity: item.quantity,
      price: item.price,
    }
  })

  const order: DemoOrder = {
    id: orderId,
    order_number: orderNumber,
    customer_id: orderData.customerId || null,
    customer_name: orderData.customerName,
    customer_email: orderData.customerEmail,
    customer_phone: orderData.customerPhone || null,
    shipping_address: orderData.shippingAddress,
    shipping_city: orderData.shippingCity,
    shipping_postal_code: orderData.shippingPostalCode,
    shipping_country: orderData.shippingCountry,
    subtotal: orderData.subtotal,
    shipping_cost: orderData.shipping,
    total_amount: orderData.total,
    status: 'PENDING',
    payment_status: orderData.paymentMethod === 'COD' ? 'PENDING' : 'PAID',
    payment_method: orderData.paymentMethod,
    created_at: new Date(),
    items,
  }

  orderStorage.set(orderId, order)
  return order
}

/**
 * Get order by ID
 */
export function getOrderById(orderId: string): DemoOrder | null {
  return orderStorage.get(orderId) || null
}

/**
 * Get order by order number
 */
export function getOrderByNumber(orderNumber: string): DemoOrder | null {
  for (const order of orderStorage.values()) {
    if (order.order_number === orderNumber) {
      return order
    }
  }
  return null
}

/**
 * Get orders with filters
 */
export function getOrders(filters?: {
  customerId?: string
  status?: string
  paymentStatus?: string
  limit?: number
  offset?: number
}): { orders: DemoOrder[], total: number } {
  let filtered = Array.from(orderStorage.values())

  if (filters?.customerId) {
    filtered = filtered.filter(o => o.customer_id === filters.customerId)
  }

  if (filters?.status) {
    filtered = filtered.filter(o => o.status === filters.status)
  }

  if (filters?.paymentStatus) {
    filtered = filtered.filter(o => o.payment_status === filters.paymentStatus)
  }

  filtered.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())

  const total = filtered.length
  const offset = filters?.offset || 0
  const limit = filters?.limit || filtered.length

  return {
    orders: filtered.slice(offset, offset + limit),
    total,
  }
}

/**
 * Update order status
 */
export function updateOrderStatus(orderId: string, status: string): { success: boolean, error?: string } {
  const order = orderStorage.get(orderId)
  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  order.status = status
  orderStorage.set(orderId, order)
  return { success: true }
}

/**
 * Update order payment status
 */
export function updateOrderPaymentStatus(orderId: string, paymentStatus: string): { success: boolean, error?: string } {
  const order = orderStorage.get(orderId)
  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  order.payment_status = paymentStatus
  orderStorage.set(orderId, order)
  return { success: true }
}

