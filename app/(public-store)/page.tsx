import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { getProductRatings } from '@/lib/utils/reviews'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { WishlistButton } from '@/components/wishlist-button'
import { getDemoCategories, getDemoProducts, getDemoCustomers, getDemoOrders } from '@/lib/demo-data'
import { ShoppingCart, Star, Heart, Sparkles, TrendingUp, Gift, Smartphone, Shirt, Home, Sparkles as BeautyIcon, Dumbbell, BookOpen, Baby, UtensilsCrossed, Users, ShoppingBag, Settings, Coffee } from 'lucide-react'
import { cookies } from 'next/headers'
import { CartSync } from '@/components/cart-sync'
import { CartHydration } from '@/components/cart-hydration'

export default async function StorePage() {
  // Get tenant from domain (layout already handles inactive store check)
  let { tenant, storeSlug } = await getTenantFromRequest()

  // Fallback to demo store if nothing found
  if (!tenant || !storeSlug || storeSlug.trim() === '') {
    const { getDemoStore } = await import('@/lib/demo-data')
    const demoStore = getDemoStore()
    tenant = demoStore as any
    storeSlug = demoStore.storeSlug || 'coffee-shop'
  }

  // Ensure storeSlug is never empty
  if (!storeSlug || storeSlug.trim() === '') {
    storeSlug = 'coffee-shop'
  }

  if (!tenant) {
    notFound()
  }

  // Fetch products and categories from demo data
  const { products: allProducts } = getDemoProducts({ limit: 12, sort: 'newest' })
  const products = allProducts
  const categories = getDemoCategories().slice(0, 8)

  const primaryColor = tenant.primaryColor || '#3b82f6'

  // Get cart and wishlist counts
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)
  
  // Get session IDs for sync
  const cookieStore = await cookies()
  const cartSessionId = cookieStore.get(`cart_session_${storeSlug}`)?.value || ''
  const wishlistSessionId = cookieStore.get(`wishlist_session_${storeSlug}`)?.value || ''
  
  // Fetch ratings for all products
  const productRatings = products.length > 0 
    ? await getProductRatings(tenant, products.map((p: any) => p.id))
    : {}

  // Get customer and order counts from demo data
  const { total: customerCount } = getDemoCustomers()
  const { total: orderCount } = getDemoOrders()

  // Category icon mapping
  const getCategoryIcon = (slug: string) => {
    const iconMap: Record<string, any> = {
      'coffee-beans': Gift,
      'espresso-drinks': Sparkles,
      'cold-brew': Sparkles,
      'pastries-snacks': UtensilsCrossed,
      'merchandise': ShoppingBag,
      'gift-sets': Gift,
      // Legacy categories
      'electronics': Smartphone,
      'fashion': Shirt,
      'home-living': Home,
      'beauty': BeautyIcon,
      'sports': Dumbbell,
      'books': BookOpen,
      'toys': Baby,
      'food': UtensilsCrossed,
    }
    return iconMap[slug] || Gift
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <CartHydration 
        storeSlug={storeSlug} 
        serverCartSessionId={cartSessionId} 
        serverWishlistSessionId={wishlistSessionId}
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
            <nav className="flex items-center gap-3">
              {/* Admin Dashboard Link */}
              <Link href={`/seller/${storeSlug}/overview`}>
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="hidden md:flex hover:scale-105 transition-transform text-xs"
                  style={{ color: primaryColor }}
                  title="Store Admin Dashboard"
                >
                  <Settings className="h-4 w-4 mr-1.5" />
                  Admin
                </Button>
              </Link>
              <Link href="/account/orders">
                <Button 
                  variant="ghost" 
                  size="sm"
                  className="hidden sm:flex hover:scale-105 transition-transform"
                  style={{ color: primaryColor }}
                >
                  My Orders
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
                  className="relative hover:scale-105 transition-transform"
                  style={{ borderColor: primaryColor }}
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  Cart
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

      {/* Hero Section */}
      {(tenant.heroTitle || tenant.heroImageUrl) && (
        <section
          className="relative overflow-hidden min-h-[400px] sm:min-h-[500px]"
          style={{
            background: tenant.heroImageUrl 
              ? `linear-gradient(135deg, ${primaryColor}15 0%, ${primaryColor}05 100%), url(${tenant.heroImageUrl})`
              : `linear-gradient(135deg, ${primaryColor}20 0%, ${primaryColor}10 100%)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 md:py-20 lg:py-24">
            {tenant.heroTitle && (
              <div className="max-w-3xl space-y-4 sm:space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/90 backdrop-blur-sm shadow-lg mb-3 sm:mb-4">
                  <Sparkles className="h-3 w-3 sm:h-4 sm:w-4" style={{ color: primaryColor }} />
                  <span className="text-xs sm:text-sm font-semibold" style={{ color: primaryColor }}>New Collection</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-extrabold text-gray-900 leading-tight">
                  {tenant.heroTitle}
                </h2>
                {tenant.heroSubtitle && (
                  <p className="text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl text-gray-700 leading-relaxed">
                    {tenant.heroSubtitle}
                  </p>
                )}
                
                {/* Stats Section */}
                {(customerCount > 0 || orderCount > 0) && (
                  <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 pt-4 sm:pt-6">
                    {customerCount > 0 && (
                      <div className="group flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-white/50 w-full sm:w-auto">
                        <div 
                          className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl shadow-md group-hover:shadow-lg transition-shadow flex-shrink-0"
                          style={{ 
                            background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`
                          }}
                        >
                          <Users className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Happy Customers</p>
                          <p className="text-base sm:text-lg md:text-xl font-bold truncate" style={{ color: primaryColor }}>
                            {customerCount.toLocaleString()}
                            {customerCount >= 1000 && <span className="text-xs sm:text-sm text-gray-500 ml-1">+</span>}
                          </p>
                        </div>
                      </div>
                    )}
                    {orderCount > 0 && (
                      <div className="group flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl bg-white/90 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border border-white/50 w-full sm:w-auto">
                        <div 
                          className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl shadow-md group-hover:shadow-lg transition-shadow flex-shrink-0"
                          style={{ 
                            background: `linear-gradient(135deg, ${primaryColor} 0%, ${primaryColor}dd 100%)`
                          }}
                        >
                          <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Orders Delivered</p>
                          <p className="text-base sm:text-lg md:text-xl font-bold truncate" style={{ color: primaryColor }}>
                            {orderCount.toLocaleString()}
                            {orderCount >= 1000 && <span className="text-xs sm:text-sm text-gray-500 ml-1">+</span>}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <div className="pt-3 sm:pt-4">
                  <Link href="/products" className="block w-full sm:w-auto">
                    <Button 
                      size="lg" 
                      className="group w-full sm:w-auto text-base sm:text-lg px-6 sm:px-10 py-5 sm:py-7 rounded-full shadow-2xl hover:shadow-3xl hover:scale-105 sm:hover:scale-110 transition-all duration-300 font-semibold relative overflow-hidden"
                      style={{ backgroundColor: primaryColor, color: 'white' }}
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <ShoppingCart className="h-4 w-4 sm:h-5 sm:w-5 group-hover:rotate-12 transition-transform duration-300" />
                      Shop Now
                        <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 group-hover:translate-x-1 transition-transform duration-300" />
                      </span>
                      <div 
                        className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300"
                        style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)' }}
                      />
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-white to-transparent"></div>
        </section>
      )}

      {/* Categories */}
      {categories.length > 0 && (
        <section className="pt-8 sm:pt-12 md:pt-16 lg:pt-20 pb-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Gift className="h-4 w-4 sm:h-6 sm:w-6 md:h-8 md:w-8" style={{ color: primaryColor }} />
                  Shop by Category
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-gray-600">Discover our amazing collections</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/category/${category.slug}`}
                  className="group"
                >
                  <Card className="hover:shadow-2xl transition-all duration-300 hover:scale-105 border-2 hover:border-opacity-100 border-opacity-0 overflow-hidden h-full flex flex-col"
                    style={{ borderColor: primaryColor }}
                  >
                    <CardContent className="p-6 text-center space-y-3 flex flex-col items-center justify-center flex-1 min-h-[180px]">
                      {category.image_url ? (
                        <div className="relative w-20 h-20 rounded-full overflow-hidden ring-2 ring-gray-100 group-hover:ring-4 transition-all flex-shrink-0"
                          style={{ 
                            borderColor: primaryColor,
                            position: 'relative'
                          }}
                        >
                          <Image
                            src={category.image_url}
                            alt={category.name}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div 
                          className="w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-pink-100 group-hover:to-purple-100 transition-all flex-shrink-0"
                          style={{
                            background: `linear-gradient(135deg, ${primaryColor}15 0%, ${primaryColor}05 100%)`
                          }}
                        >
                          {(() => {
                            const IconComponent = getCategoryIcon(category.slug)
                            return <IconComponent className="h-8 w-8" style={{ color: primaryColor }} />
                          })()}
                        </div>
                      )}
                      <div className="flex-1 flex items-center justify-center w-full">
                        <h3 className="font-semibold text-gray-900 group-hover:text-gray-900 transition-colors text-[10px] sm:text-xs md:text-sm line-clamp-2 overflow-hidden text-ellipsis">
                          {category.name}
                        </h3>
                      </div>
                      {category.description && (
                        <p className="text-[9px] sm:text-[10px] md:text-xs text-gray-500 line-clamp-2 overflow-hidden text-ellipsis w-full">
                          {category.description}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products */}
      <section className="py-16 bg-gradient-to-b from-white to-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                <Star className="h-4 w-4 sm:h-6 sm:w-6 md:h-8 md:w-8 fill-yellow-400 text-yellow-400" />
                Featured Products
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-gray-600">Handpicked just for you ✨</p>
            </div>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-3xl sm:text-4xl md:text-6xl mb-4">🛒</div>
              <p className="text-xs sm:text-sm md:text-lg lg:text-xl text-gray-500 mb-2">No products available yet.</p>
              <p className="text-[10px] sm:text-xs md:text-sm text-gray-400">Check back soon for amazing products!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
              {products.map((product: any) => {
                // Handle images - can be JSON string, plain string, or array
                let images: string[] = []
                if (product.images) {
                  if (typeof product.images === 'string') {
                    try {
                      // Try to parse as JSON first
                      const parsed = JSON.parse(product.images)
                      images = Array.isArray(parsed) ? parsed : [product.images]
                    } catch {
                      // If parsing fails, treat as single URL string
                      images = [product.images]
                    }
                  } else if (Array.isArray(product.images)) {
                    images = product.images
                  }
                }
                const hasDiscount = product.compare_price && Number(product.compare_price) > Number(product.price)
                const discountPercent = hasDiscount 
                  ? Math.round(((Number(product.compare_price) - Number(product.price)) / Number(product.compare_price)) * 100)
                  : 0
                const rating = productRatings[product.id] || { averageRating: 0, totalReviews: 0 }
                
                return (
                  <Link
                    key={product.id}
                    href={`/product/${product.id}`}
                    className="group w-full"
                  >
                    <Card className="hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] overflow-hidden border-0 shadow-md h-full flex flex-col w-full">
                      <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0" style={{ position: 'relative' }}>
                        {images[0] ? (
                          <>
                            <Image
                              src={images[0]}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-110 transition-transform duration-500"
                              unoptimized
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-6xl">
                            🎁
                          </div>
                        )}
                        {hasDiscount && (
                          <Badge 
                            className="absolute top-3 right-3 bg-red-500 text-white border-0 shadow-lg"
                          >
                            -{discountPercent}%
                          </Badge>
                        )}
                        {product.stock > 0 && (
                          <Badge 
                            className="absolute top-3 left-3 bg-green-500 text-white border-0 shadow-lg"
                          >
                            In Stock
                          </Badge>
                        )}
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <WishlistButton
                            storeSlug={storeSlug}
                            productId={product.id}
                            primaryColor={primaryColor}
                            variant="ghost"
                            size="sm"
                            className="rounded-full shadow-lg bg-white/90 hover:bg-white"
                          />
                        </div>
                      </div>
                      <CardContent className="p-2 sm:p-3 md:p-5 space-y-1 sm:space-y-2 flex flex-col flex-1">
                        <h3 className="font-bold text-xs sm:text-sm md:text-base lg:text-lg text-gray-900 group-hover:text-gray-700 transition-colors line-clamp-2 min-h-[2.5rem] sm:min-h-[3.5rem]">
                          {product.name}
                        </h3>
                        {product.description && (
                          <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 line-clamp-2 flex-1">
                            {product.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-1 sm:pt-2 mt-auto">
                          <div className="flex items-baseline gap-1 sm:gap-2">
                            <p className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold" style={{ color: primaryColor }}>
                              ${Number(product.price).toFixed(2)}
                            </p>
                            {hasDiscount && (
                              <p className="text-[10px] sm:text-xs md:text-sm text-gray-400 line-through">
                                ${Number(product.compare_price).toFixed(2)}
                              </p>
                            )}
                          </div>
                          {rating.averageRating > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                              <span className="text-[10px] sm:text-xs md:text-sm text-gray-600">
                                {rating.averageRating.toFixed(1)}
                              </span>
                          </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </section>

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
                <li><Link href="/account/orders" className="hover:text-white transition-colors">My Orders</Link></li>
                <li><Link href="/checkout" className="hover:text-white transition-colors">Checkout</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">About</h4>
              <p className="text-gray-400 text-sm">
                Secure payments, fast delivery, and a curated selection of quality products. Shop with confidence any time.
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

