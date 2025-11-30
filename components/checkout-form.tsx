'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CreditCard, Banknote, Loader2 } from 'lucide-react'
import { createOrder } from '@/lib/demo-services/client-orders'
import { clearCart } from '@/lib/demo-services/client-cart'
import { getCustomerSession } from '@/lib/demo-services/client-auth'

// Declare PayHere global type
declare global {
  interface Window {
    payhere?: {
      startPayment: (payment: any) => void
    }
  }
}

interface CheckoutFormProps {
  storeSlug: string
  primaryColor: string
  hasPayHere: boolean
  cartProducts: any[]
  subtotal: number
  shipping: number
  total: number
  customerInfo?: {
    email: string
    firstName?: string
    lastName?: string
    phone?: string
    address?: string
    city?: string
    country?: string
    postalCode?: string
  } | null
  allowedPaymentMethods?: string[]
}

export function CheckoutForm({
  storeSlug,
  primaryColor,
  hasPayHere,
  cartProducts,
  subtotal,
  shipping,
  total,
  customerInfo,
  allowedPaymentMethods = ['CREDIT_CARD', 'COD'],
}: CheckoutFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  
  // Set default payment method based on allowed methods
  const getDefaultPaymentMethod = (): 'payhere' | 'cod' => {
    if (hasPayHere && allowedPaymentMethods.includes('CREDIT_CARD')) {
      return 'payhere'
    }
    if (allowedPaymentMethods.includes('COD')) {
      return 'cod'
    }
    return 'payhere' // Fallback
  }
  
  const [paymentMethod, setPaymentMethod] = useState<'payhere' | 'cod'>(getDefaultPaymentMethod())

  // Update payment method if current selection is not allowed
  useEffect(() => {
    if (paymentMethod === 'payhere' && (!hasPayHere || !allowedPaymentMethods.includes('CREDIT_CARD'))) {
      if (allowedPaymentMethods.includes('COD')) {
        setPaymentMethod('cod')
      }
    } else if (paymentMethod === 'cod' && !allowedPaymentMethods.includes('COD')) {
      if (hasPayHere && allowedPaymentMethods.includes('CREDIT_CARD')) {
        setPaymentMethod('payhere')
      }
    }
  }, [allowedPaymentMethods, hasPayHere, paymentMethod])
  const [formData, setFormData] = useState({
    firstName: customerInfo?.firstName || '',
    lastName: customerInfo?.lastName || '',
    email: customerInfo?.email || '',
    phone: customerInfo?.phone || '',
    address: customerInfo?.address || '',
    city: customerInfo?.city || '',
    postalCode: customerInfo?.postalCode || '',
    country: customerInfo?.country || '',
  })
  
  const isLoggedIn = !!customerInfo

  // Load PayHere SDK
  useEffect(() => {
    if (hasPayHere && paymentMethod === 'payhere') {
      // Check if script already exists
      const existingScript = document.querySelector('script[src*="payhere.js"]')
      if (existingScript) {
        console.log('PayHere SDK already loaded')
        return
      }

      const script = document.createElement('script')
      // Always use the official PayHere JS SDK URL.
      // Sandbox vs production is controlled by the `sandbox` flag in payment data,
      // not by changing the script host.
      script.src = 'https://www.payhere.lk/lib/payhere.js'
      script.async = true
      script.onload = () => {
        console.log('PayHere SDK loaded from:', script.src)
      }
      script.onerror = () => {
        console.error('Failed to load PayHere SDK')
      }
      document.body.appendChild(script)
    }
  }, [hasPayHere, paymentMethod])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      // Use demo store slug if storeSlug is empty
      const effectiveStoreSlug = storeSlug || 'coffee-shop'
      
      // Get customer session if logged in
      const customerSession = getCustomerSession(effectiveStoreSlug)
      
      // Create order using client-side service
      const order = createOrder(effectiveStoreSlug, {
        customerId: customerSession?.id || null,
        customerName: `${formData.firstName} ${formData.lastName}`,
        customerEmail: formData.email,
        customerPhone: formData.phone || null,
        shippingAddress: formData.address,
        shippingCity: formData.city,
        shippingPostalCode: formData.postalCode,
        shippingCountry: formData.country,
          items: cartProducts.map((item: any) => ({
            productId: item.id,
            quantity: item.quantity || 1,
            price: Number(item.price),
          })),
          subtotal,
          shipping,
          total,
        paymentMethod: paymentMethod === 'payhere' ? 'CREDIT_CARD' : 'COD',
      })

      // Clear cart after order creation
      clearCart(effectiveStoreSlug)

      if (paymentMethod === 'payhere' && hasPayHere) {
        // Simulate PayHere payment for demo (always succeeds)
        // In a real app, this would use the PayHere SDK
        setTimeout(() => {
          // Simulate successful payment
          router.push(`/order/${order.id}?payment=success`)
        }, 1000)
      } else {
        // Cash on Delivery - redirect to order confirmation
        router.push(`/order/${order.id}`)
      }
    } catch (error: any) {
      console.error('Error placing order:', error)
      alert(error.message || 'Failed to place order. Please try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="John"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="Doe"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="john@example.com"
              disabled={isLoggedIn}
              className={isLoggedIn ? 'bg-gray-100 dark:bg-gray-800 cursor-not-allowed' : ''}
            />
            {isLoggedIn && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Email is set from your account and cannot be changed
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone *</Label>
            <Input
              id="phone"
              type="tel"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="+1 234 567 8900"
            />
          </div>
        </CardContent>
      </Card>

      {/* Shipping Address */}
      <Card>
        <CardHeader>
          <CardTitle>Shipping Address</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="address">Street Address *</Label>
            <Input
              id="address"
              required
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="123 Main St"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="city">City *</Label>
              <Input
                id="city"
                required
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="New York"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="postalCode">Postal Code *</Label>
              <Input
                id="postalCode"
                required
                value={formData.postalCode}
                onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                placeholder="10001"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country *</Label>
            <Input
              id="country"
              required
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
              placeholder="United States"
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {hasPayHere && allowedPaymentMethods.includes('CREDIT_CARD') && (
            <button
              type="button"
              onClick={() => setPaymentMethod('payhere')}
              className={`w-full p-4 border-2 rounded-lg transition-all ${
                paymentMethod === 'payhere'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5" style={{ color: primaryColor }} />
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-gray-900">Pay with Credit Card</h3>
                  <p className="text-sm text-gray-500">Secure payment via PayHere</p>
                </div>
                {paymentMethod === 'payhere' && (
                  <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  </div>
                )}
              </div>
            </button>
          )}
          
          {allowedPaymentMethods.includes('COD') && (
            <button
              type="button"
              onClick={() => setPaymentMethod('cod')}
              className={`w-full p-4 border-2 rounded-lg transition-all ${
                paymentMethod === 'cod'
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-3">
                <Banknote className="h-5 w-5" style={{ color: primaryColor }} />
                <div className="flex-1 text-left">
                  <h3 className="font-semibold text-gray-900">Cash on Delivery</h3>
                  <p className="text-sm text-gray-500">Pay when you receive your order</p>
                </div>
                {paymentMethod === 'cod' && (
                  <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  </div>
                )}
              </div>
            </button>
          )}

          {!hasPayHere && paymentMethod === 'payhere' && (
            <p className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded-lg">
              PayHere is not configured for this store. Please select Cash on Delivery.
            </p>
          )}

          {allowedPaymentMethods.length === 0 && (
            <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">
              No payment methods are available for the products in your cart. Please contact support.
            </p>
          )}

          {!allowedPaymentMethods.includes('CREDIT_CARD') && !allowedPaymentMethods.includes('COD') && (
            <p className="text-sm text-yellow-600 bg-yellow-50 p-3 rounded-lg">
              Some products in your cart have restricted payment methods. Please review your cart.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Submit Button */}
      <Button
        type="submit"
        size="lg"
        className="w-full rounded-full"
        style={{ backgroundColor: primaryColor, color: 'white' }}
        disabled={loading || (!hasPayHere && paymentMethod === 'payhere')}
      >
        {loading ? (
          <>
            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            {paymentMethod === 'payhere' ? 'Proceed to Payment' : 'Place Order'}
          </>
        )}
      </Button>
    </form>
  )
}

