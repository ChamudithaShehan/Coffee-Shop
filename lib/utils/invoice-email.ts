'use server'

import { sendEmail } from './email'
import type { TenantConfig } from '@/lib/tenant'

/**
 * Generate invoice email HTML with store theme
 */
function generateInvoiceEmailHtml(
  tenant: TenantConfig,
  order: {
    orderNumber: string
    orderId: string
    createdAt: Date
    status: string
    paymentStatus: string
    total: number
    subtotal: number
    shipping: number
  },
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    postalCode: string
    country: string
  },
  items: Array<{
    name: string
    quantity: number
    price: number
    image?: string
  }>
): string {
  const primaryColor = tenant.primaryColor || '#3b82f6'
  
  // Convert hex to RGB for gradient
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result ? {
      r: parseInt(result[1], 16),
      g: parseInt(result[2], 16),
      b: parseInt(result[3], 16)
    } : { r: 59, g: 130, b: 246 }
  }
  
  const rgb = hexToRgb(primaryColor)
  const darkerRgb = {
    r: Math.max(0, rgb.r - 20),
    g: Math.max(0, rgb.g - 20),
    b: Math.max(0, rgb.b - 20)
  }
  const darkerColor = `rgb(${darkerRgb.r}, ${darkerRgb.g}, ${darkerRgb.b})`
  
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
  
  const itemsHtml = items.map(item => `
    <tr style="border-bottom: 1px solid #e0e0e0;">
      <td style="padding: 15px; vertical-align: top;">
        ${item.image ? `<img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 5px;">` : ''}
      </td>
      <td style="padding: 15px; vertical-align: top;">
        <strong style="color: #333; font-size: 16px;">${item.name}</strong>
      </td>
      <td style="padding: 15px; text-align: center; vertical-align: top; color: #666;">
        ${item.quantity}
      </td>
      <td style="padding: 15px; text-align: right; vertical-align: top; color: #333; font-weight: 600;">
        ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(item.price)}
      </td>
      <td style="padding: 15px; text-align: right; vertical-align: top; color: ${primaryColor}; font-weight: 600;">
        ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(item.price * item.quantity)}
      </td>
    </tr>
  `).join('')
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px; background: #f5f5f5;">
        <div style="background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
          <!-- Header -->
          <div style="background: linear-gradient(135deg, ${primaryColor} 0%, ${darkerColor} 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">Order Confirmation</h1>
            <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0; font-size: 16px;">Thank you for your purchase!</p>
          </div>
          
          <!-- Order Info -->
          <div style="padding: 30px; background: white;">
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 25px; border-left: 4px solid ${primaryColor};">
              <p style="margin: 0 0 10px 0; color: #666; font-size: 14px;">Order Number</p>
              <p style="margin: 0; font-size: 24px; font-weight: bold; color: ${primaryColor};">
                ${order.orderNumber}
              </p>
              <p style="margin: 10px 0 0 0; color: #666; font-size: 14px;">Placed on ${orderDate}</p>
            </div>
            
            <!-- Order Status -->
            <div style="display: flex; gap: 15px; margin-bottom: 25px;">
              <div style="flex: 1; background: #f0f9ff; padding: 15px; border-radius: 8px; border: 1px solid ${primaryColor}40;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase;">Status</p>
                <p style="margin: 0; font-weight: 600; color: ${primaryColor}; font-size: 16px;">${order.status}</p>
              </div>
              <div style="flex: 1; background: #f0f9ff; padding: 15px; border-radius: 8px; border: 1px solid ${primaryColor}40;">
                <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase;">Payment</p>
                <p style="margin: 0; font-weight: 600; color: ${primaryColor}; font-size: 16px;">${order.paymentStatus}</p>
              </div>
            </div>
            
            <!-- Items Table -->
            <h2 style="color: #333; font-size: 20px; margin: 0 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid ${primaryColor};">Order Items</h2>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px;">
              <thead>
                <tr style="background: ${primaryColor}15; border-bottom: 2px solid ${primaryColor};">
                  <th style="padding: 12px; text-align: left; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600;">Image</th>
                  <th style="padding: 12px; text-align: left; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600;">Product</th>
                  <th style="padding: 12px; text-align: center; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600;">Qty</th>
                  <th style="padding: 12px; text-align: right; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600;">Price</th>
                  <th style="padding: 12px; text-align: right; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>
            
            <!-- Order Summary -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Subtotal:</span>
                <span style="color: #333; font-weight: 600;">
                  ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(order.subtotal)}
                </span>
              </div>
              <div style="display: flex; justify-content: space-between; margin-bottom: 10px;">
                <span style="color: #666;">Shipping:</span>
                <span style="color: #333; font-weight: 600;">
                  ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(order.shipping)}
                </span>
              </div>
              <div style="display: flex; justify-content: space-between; padding-top: 15px; border-top: 2px solid ${primaryColor}; margin-top: 10px;">
                <span style="color: #333; font-size: 18px; font-weight: bold;">Total:</span>
                <span style="color: ${primaryColor}; font-size: 24px; font-weight: bold;">
                  ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'LKR' }).format(order.total)}
                </span>
              </div>
            </div>
            
            <!-- Shipping Address -->
            <div style="background: #f9f9f9; padding: 20px; border-radius: 8px; margin-bottom: 25px;">
              <h3 style="color: #333; font-size: 16px; margin: 0 0 15px 0; padding-bottom: 10px; border-bottom: 1px solid #e0e0e0;">Shipping Address</h3>
              <p style="margin: 5px 0; color: #666; line-height: 1.8;">
                <strong>${customer.firstName} ${customer.lastName}</strong><br>
                ${customer.address}<br>
                ${customer.city}, ${customer.postalCode}<br>
                ${customer.country}<br>
                <strong>Phone:</strong> ${customer.phone}
              </p>
            </div>
            
            <!-- Footer -->
            <div style="text-align: center; padding-top: 20px; border-top: 1px solid #e0e0e0;">
              <p style="color: #999; font-size: 12px; margin: 0;">
                This is an automated invoice from <strong>${tenant.businessName || tenant.storeName}</strong>.<br>
                If you have any questions, please contact us.
              </p>
            </div>
          </div>
        </div>
      </body>
    </html>
  `
}

/**
 * Send invoice email to customer
 */
export async function sendInvoiceEmail(
  storeSlug: string,
  tenant: TenantConfig,
  order: {
    orderNumber: string
    orderId: string
    createdAt: Date
    status: string
    paymentStatus: string
    total: number
    subtotal: number
    shipping: number
  },
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    postalCode: string
    country: string
  },
  items: Array<{
    name: string
    quantity: number
    price: number
    image?: string
  }>
): Promise<{ success: boolean; error?: string }> {
  try {
    // Check if email is configured
    if (!tenant.storeEmail || !tenant.storeEmailAppPassword) {
      console.log('Email not configured, skipping invoice email')
      return { success: false, error: 'Email not configured' }
    }
    
    const emailHtml = generateInvoiceEmailHtml(tenant, order, customer, items)
    
    const result = await sendEmail(
      storeSlug,
      customer.email,
      `Order Confirmation - ${order.orderNumber} - ${tenant.businessName || tenant.storeName}`,
      emailHtml
    )
    
    if (result.success) {
      console.log(`Invoice email sent to ${customer.email} for order ${order.orderNumber}`)
    } else {
      console.error(`Failed to send invoice email: ${result.error}`)
    }
    
    return result
  } catch (error: any) {
    console.error('Error sending invoice email:', error)
    return { success: false, error: error.message || 'Failed to send invoice email' }
  }
}

