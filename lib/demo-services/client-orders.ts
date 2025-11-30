/**
 * Client-Side Orders Service
 * Uses localStorage to persist orders
 */

import { DEMO_PRODUCTS, DEMO_ORDERS, type DemoOrder, type DemoOrderItem } from '../demo-data'

/**
 * Get orders from localStorage
 */
function getOrdersStorage(storeSlug: string): DemoOrder[] {
  if (typeof window === 'undefined') {
    return DEMO_ORDERS
  }

  const key = `orders_${storeSlug}`
  const stored = localStorage.getItem(key)
  const storedOrders = stored ? JSON.parse(stored) : []
  
  // Merge with demo orders (avoid duplicates)
  const demoOrderIds = new Set(DEMO_ORDERS.map(o => o.id))
  const newOrders = storedOrders.filter((o: DemoOrder) => !demoOrderIds.has(o.id))
  
  return [...DEMO_ORDERS, ...newOrders]
}

/**
 * Save orders to localStorage
 */
function saveOrdersStorage(storeSlug: string, orders: DemoOrder[]): void {
  if (typeof window === 'undefined') {
    return
  }

  // Only save new orders (not demo orders)
  const demoOrderIds = new Set(DEMO_ORDERS.map(o => o.id))
  const newOrders = orders.filter(o => !demoOrderIds.has(o.id))
  
  const key = `orders_${storeSlug}`
  localStorage.setItem(key, JSON.stringify(newOrders))
}

/**
 * Create a new order
 */
export function createOrder(storeSlug: string, orderData: {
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
  const orders = getOrdersStorage(storeSlug)
  const orderCounter = orders.length + 1
  const orderId = `order-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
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

  const allOrders = [...orders, order]
  saveOrdersStorage(storeSlug, allOrders)
  
  return order
}

/**
 * Get order by ID
 */
export function getOrderById(storeSlug: string, orderId: string): DemoOrder | null {
  const orders = getOrdersStorage(storeSlug)
  return orders.find(o => o.id === orderId) || null
}

/**
 * Get order by order number
 */
export function getOrderByNumber(storeSlug: string, orderNumber: string): DemoOrder | null {
  const orders = getOrdersStorage(storeSlug)
  return orders.find(o => o.order_number === orderNumber) || null
}

/**
 * Get orders with filters
 */
export function getOrders(storeSlug: string, filters?: {
  customerId?: string
  status?: string
  paymentStatus?: string
  limit?: number
  offset?: number
}): { orders: DemoOrder[], total: number } {
  let filtered = getOrdersStorage(storeSlug)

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
export function updateOrderStatus(storeSlug: string, orderId: string, status: string): { success: boolean, error?: string } {
  const orders = getOrdersStorage(storeSlug)
  const order = orders.find(o => o.id === orderId)
  
  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  order.status = status
  saveOrdersStorage(storeSlug, orders)
  return { success: true }
}

/**
 * Update order payment status
 */
export function updateOrderPaymentStatus(storeSlug: string, orderId: string, paymentStatus: string): { success: boolean, error?: string } {
  const orders = getOrdersStorage(storeSlug)
  const order = orders.find(o => o.id === orderId)
  
  if (!order) {
    return { success: false, error: 'Order not found' }
  }

  order.payment_status = paymentStatus
  saveOrdersStorage(storeSlug, orders)
  return { success: true }
}

