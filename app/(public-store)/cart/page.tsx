import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { ArrowLeft, ShoppingCart, Heart, Coffee } from 'lucide-react'
import { cookies } from 'next/headers'
import { CartItemActions } from '@/components/cart-item-actions'
import { getCartItemsWithDetailsServer } from '@/lib/demo-services/server-cart'
import { CartSync } from '@/components/cart-sync'
import { CartHydration } from '@/components/cart-hydration'

export default async function CartPage() {
  // Get tenant from domain
  const { tenant, storeSlug } = await getTenantFromRequest()

  if (!tenant || !storeSlug) {
    notFound()
  }

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)

  // Fetch cart items from server-side service
  const cookieStore = await cookies()
  const cartSessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value || ''
  const wishlistSessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value || ''
  
  // Initialize demo cart if empty (for demo purposes)
  const { initializeDemoCartServer } = await import('@/lib/demo-services/server-cart')
  await initializeDemoCartServer(storeSlug)
  
  const cartItemsWithDetails = await getCartItemsWithDetailsServer(storeSlug)
  const cartProducts = cartItemsWithDetails.map(item => ({
    ...item.product,
    quantity: item.quantity,
  }))

  // Prepare cart items for client hydration (convert to CartItem format)
  const serverCartItems = cartItemsWithDetails.map(item => ({
    productId: item.productId,
    quantity: item.quantity,
    price: item.price,
    name: item.name,
    image: item.image,
  }))

  const subtotal = cartProducts.reduce((sum, item) => {
    return sum + (Number(item.price) * (item.quantity || 1))
  }, 0)
  const shipping = subtotal > 50 ? 0 : 10
  const total = subtotal + shipping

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
              <Link href="/">
                <Button variant="ghost" className="hover:scale-105 transition-transform px-2 sm:px-4">
                  <ArrowLeft className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back to Store</span>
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

      {/* Cart Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center gap-3 mb-8">
          <ShoppingCart className="h-8 w-8" style={{ color: primaryColor }} />
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          {cartProducts.length > 0 && (
            <Badge className="ml-2" style={{ backgroundColor: primaryColor, color: 'white' }}>
              {cartProducts.length} {cartProducts.length === 1 ? 'item' : 'items'}
            </Badge>
          )}
        </div>

        {cartProducts.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Start adding items to your cart!</p>
            <Link href="/">
              <Button 
                size="lg"
                className="rounded-full"
                style={{ backgroundColor: primaryColor, color: 'white' }}
              >
                Continue Shopping
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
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
                const hasDiscount = item.compare_price && Number(item.compare_price) > Number(item.price)
                
                return (
                  <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <Link href={`/product/${item.id}`} className="flex-shrink-0">
                          <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200" style={{ position: 'relative' }}>
                            {images[0] ? (
                              <Image
                                src={images[0]}
                                alt={item.name}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-3xl">
                                🎁
                              </div>
                            )}
                          </div>
                        </Link>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <Link href={`/product/${item.id}`}>
                            <h3 className="font-semibold text-lg text-gray-900 hover:text-gray-700 transition-colors line-clamp-2 mb-2">
                              {item.name}
                            </h3>
                          </Link>
                          {item.description && (
                            <p className="text-sm text-gray-500 line-clamp-1 mb-3">
                              {item.description}
                            </p>
                          )}
                          
                          {/* Price and Quantity */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-baseline gap-2">
                              <p className="text-xl font-bold" style={{ color: primaryColor }}>
                                ${Number(item.price).toFixed(2)}
                              </p>
                              {hasDiscount && (
                                <p className="text-sm text-gray-400 line-through">
                                  ${Number(item.compare_price).toFixed(2)}
                                </p>
                              )}
                            </div>

                            {/* Quantity Controls */}
                            <CartItemActions
                              storeSlug={storeSlug}
                              productId={item.id}
                              quantity={item.quantity || 1}
                              stock={item.stock || 0}
                            />
                          </div>

                          {/* Subtotal */}
                          <div className="mt-3 pt-3 border-t">
                            <p className="text-sm text-gray-600">
                              Subtotal: <span className="font-semibold" style={{ color: primaryColor }}>
                                ${(Number(item.price) * (item.quantity || 1)).toFixed(2)}
                              </span>
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="sticky top-24">
                <CardContent className="p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-6">Order Summary</h2>
                  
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

                  <Link href="/checkout">
                    <Button
                      size="lg"
                      className="w-full rounded-full mb-4"
                      style={{ backgroundColor: primaryColor, color: 'white' }}
                    >
                      Proceed to Checkout
                    </Button>
                  </Link>
                  
                  <Link href="/">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full rounded-full"
                      style={{ borderColor: primaryColor }}
                    >
                      Continue Shopping
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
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
                Review your items, adjust quantities, and proceed to a secure checkout experience optimized for conversions.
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
            <p>
              &copy; {new Date().getFullYear()} {tenant.businessName || tenant.storeName}. All rights reserved. Made with ❤️
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

