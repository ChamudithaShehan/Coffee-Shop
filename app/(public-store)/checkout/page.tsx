import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { ArrowLeft, ShoppingCart, Heart, CreditCard, Banknote, Coffee } from 'lucide-react'
import { cookies } from 'next/headers'
import { CheckoutForm } from '@/components/checkout-form'
import { getCustomerSession } from '@/lib/utils/customer-session'
import { getCartItemsWithDetailsServer } from '@/lib/demo-services/server-cart'
import { CartSync } from '@/components/cart-sync'
import { CartHydration } from '@/components/cart-hydration'

export default async function CheckoutPage() {
  // Get tenant from domain
  const { tenant, storeSlug } = await getTenantFromRequest()

  if (!tenant || !storeSlug) {
    notFound()
  }

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  // Get customer session if logged in
  const customerSession = await getCustomerSession(storeSlug)
  let customerInfo: {
    email: string
    firstName?: string
    lastName?: string
    phone?: string
    address?: string
    city?: string
    country?: string
    postalCode?: string
  } | null = null

  if (customerSession) {
    // For demo: use customer session data directly
    customerInfo = {
      email: customerSession.email || '',
      firstName: customerSession.firstName || undefined,
      lastName: customerSession.lastName || undefined,
    }
  }

  // Fetch cart items from server-side service
  const cookieStore = await cookies()
  const cartSessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value || ''
  const wishlistSessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value || ''

  if (!cartSessionId) {
    // Redirect to cart if no session
    redirect(`/cart`)
  }

  const cartItemsWithDetails = await getCartItemsWithDetailsServer(storeSlug)

  // If cart is empty, redirect to cart page
  if (cartItemsWithDetails.length === 0) {
    redirect(`/cart`)
  }

  // Convert to cart products format
  const cartProducts = cartItemsWithDetails.map(item => ({
    ...item.product,
    quantity: item.quantity,
  }))

  // Prepare cart items for client hydration
  const serverCartItems = cartItemsWithDetails.map(item => ({
    productId: item.productId,
    quantity: item.quantity,
    price: item.price,
    name: item.name,
    image: item.image,
  }))

  // Convert to serializable format
  const cartProductsSerialized = cartProducts.map((item: any) => ({
    ...item,
    price: Number(item.price),
    compare_price: item.compare_price ? Number(item.compare_price) : null,
    id: item.id,
    name: item.name,
    images: item.images || [],
  }))

  const subtotal = cartProductsSerialized.reduce((sum, item) => {
    return sum + (item.price * (item.quantity || 1))
  }, 0)
  const shipping = subtotal > 50 ? 0 : 10
  const total = subtotal + shipping

  // Check if PayHere is configured
  const hasPayHere = !!(tenant.payhereMerchantId && tenant.payhereSecretId)

  // Determine allowed payment methods based on products in cart
  // If all products allow both methods, show both. Otherwise, show only the intersection.
  let allowedPaymentMethods: string[] = ['CREDIT_CARD', 'COD'] // Default to both
  
  if (cartProductsSerialized.length > 0) {
    try {
      // Get payment methods for each product
      const productPaymentMethods = cartProductsSerialized.map((item: any) => {
        if (item.payment_methods) {
          try {
            return JSON.parse(item.payment_methods) as string[]
          } catch {
            return ['CREDIT_CARD', 'COD'] // Default if parsing fails
          }
        }
        return ['CREDIT_CARD', 'COD'] // Default if not set
      })

      // Find intersection - only methods allowed by ALL products
      if (productPaymentMethods.length > 0) {
        allowedPaymentMethods = productPaymentMethods.reduce((acc: string[], methods: string[]) => {
          return acc.filter(method => methods.includes(method))
        }, productPaymentMethods[0] || ['CREDIT_CARD', 'COD'])
      }
    } catch (error) {
      console.error('Error determining payment methods:', error)
      // Default to both if error
      allowedPaymentMethods = ['CREDIT_CARD', 'COD']
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <CartHydration 
        storeSlug={storeSlug} 
        serverCartSessionId={cartSessionId} 
        serverWishlistSessionId={wishlistSessionId}
        serverCartItems={serverCartItems}
      />
      <CartSync storeSlug={storeSlug} serverCartSessionId={cartSessionId} serverWishlistSessionId={wishlistSessionId} />
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href="/" className="flex items-center gap-3 group">
              {tenant.logoUrl ? (
                <div className="relative h-12 flex items-center rounded-xl overflow-hidden ring-2 ring-gray-200 group-hover:ring-2 group-hover:ring-opacity-50 transition-all bg-white">
                  <Image
                    src={tenant.logoUrl}
                    alt={tenant.businessName || tenant.storeName}
                    width={200}
                    height={48}
                    className="h-12 w-auto object-contain"
                    style={{ width: 'auto', maxWidth: '200px' }}
                    unoptimized={tenant.logoUrl.startsWith('http')}
                    priority
                  />
                </div>
              ) : (
                <div className="relative h-10 w-10 sm:h-12 sm:w-12 flex items-center justify-center rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 ring-2 ring-amber-200 group-hover:ring-amber-300 transition-all shadow-md group-hover:shadow-lg">
                  <Coffee className="h-6 w-6 sm:h-7 sm:w-7 text-white" strokeWidth={2.5} />
                </div>
              )}
              <div>
                <h1 className="text-xs sm:text-sm md:text-lg lg:text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  {tenant.businessName || tenant.storeName}
                </h1>
                <p className="text-[10px] sm:text-xs text-gray-500">Shop with confidence ✨</p>
              </div>
            </Link>
            <nav className="flex items-center gap-2 sm:gap-3">
              <Link href="/cart">
                <Button variant="ghost" className="hover:scale-105 transition-transform px-2 sm:px-4">
                  <ArrowLeft className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back to Cart</span>
                </Button>
              </Link>
              <Link href="/wishlist">
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="relative hover:scale-105 transition-transform"
                  style={{ color: primaryColor }}
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span 
                      className="absolute -top-1 -right-1 text-white text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {wishlistCount > 9 ? '9+' : wishlistCount}
                    </span>
                  )}
                </Button>
              </Link>
              <Link href="/cart">
                <Button 
                  variant="outline" 
                  className="relative hover:scale-105 transition-transform px-2 sm:px-4"
                  style={{ borderColor: primaryColor }}
                >
                  <ShoppingCart className="h-5 w-5 sm:mr-2" />
                  <span className="hidden sm:inline">Cart</span>
                  {cartCount > 0 && (
                    <span 
                      className="absolute -top-2 -right-2 text-white text-xs font-bold rounded-full min-w-[20px] h-5 px-1 flex items-center justify-center shadow-lg"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </Button>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Checkout Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
          <p className="text-gray-600">Complete your order below</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <CheckoutForm 
              storeSlug={storeSlug}
              primaryColor={primaryColor}
              hasPayHere={hasPayHere}
              cartProducts={cartProductsSerialized}
              subtotal={subtotal}
              shipping={shipping}
              total={total}
              customerInfo={customerInfo}
              allowedPaymentMethods={allowedPaymentMethods}
            />
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardContent className="p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
                
                {/* Cart Items */}
                <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                  {cartProducts.map((item: any) => {
                    // Handle images - can be JSON string, plain string, or array
                    let images: string[] = []
                    if (item.images) {
                      if (typeof item.images === 'string') {
                        try {
                          const parsed = JSON.parse(item.images)
                          images = Array.isArray(parsed) ? parsed : [item.images]
                        } catch {
                          images = [item.images]
                        }
                      } else if (Array.isArray(item.images)) {
                        images = item.images
                      }
                    }
                    
                    return (
                      <div key={item.id} className="flex gap-3 pb-4 border-b last:border-0">
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 flex-shrink-0" style={{ position: 'relative' }}>
                          {images[0] ? (
                            <Image
                              src={images[0]}
                              alt={item.name}
                              fill
                              className="object-cover"
                              unoptimized
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-2xl">
                              🎁
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-sm text-gray-900 line-clamp-1">
                            {item.name}
                          </h4>
                          <p className="text-xs text-gray-500">Qty: {item.quantity || 1}</p>
                          <p className="text-sm font-semibold mt-1" style={{ color: primaryColor }}>
                            ${(Number(item.price) * (item.quantity || 1)).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span className="font-semibold">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className="font-semibold">
                      {shipping === 0 ? (
                        <span className="text-green-600">Free</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>
                  {subtotal < 50 && (
                    <p className="text-xs text-gray-500">
                      Add ${(50 - subtotal).toFixed(2)} more for free shipping!
                    </p>
                  )}
                  <div className="border-t pt-4">
                    <div className="flex justify-between text-lg font-bold text-gray-900">
                      <span>Total</span>
                      <span style={{ color: primaryColor }}>${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <Link href="/cart">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full rounded-full"
                    style={{ borderColor: primaryColor }}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Cart
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                {tenant.businessName || tenant.storeName}
              </h3>
              <p className="text-gray-400">Your trusted shopping destination</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
                <li><Link href="/products" className="hover:text-white transition-colors">All Products</Link></li>
                <li><Link href="/cart" className="hover:text-white transition-colors">Cart</Link></li>
                <li><Link href="/wishlist" className="hover:text-white transition-colors">Wishlist</Link></li>
                <li><Link href="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">About</h4>
              <p className="text-gray-400 text-sm">
                Encrypted payments powered by PayHere and a smooth checkout flow built to reduce cart abandonment.
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-gray-400 space-y-4">
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              {tenant.refundPolicyUrl && (
                <a
                  href={tenant.refundPolicyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
                >
                  Refund Policy
                </a>
              )}
              {tenant.privacyPolicyUrl && (
                <a
                  href={tenant.privacyPolicyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              )}
              {tenant.termsUrl && (
                <a
                  href={tenant.termsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1 rounded-full border border-gray-700 hover:border-white hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </a>
              )}
            </div>
            <p className="text-xs sm:text-sm">
              &copy; {new Date().getFullYear()} {tenant.businessName || tenant.storeName}. All rights reserved.{' '}
              <span className="block sm:inline">
                Developed by{' '}
                <a
                  href="https://braintisa.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-2 text-white hover:text-white"
                >
                  Brain<span style={{ color: '#FEC009' }}>t</span>isa
                </a>.
              </span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

