import { getTenantFromRequest } from '@/lib/utils/tenant-lookup'
import { notFound } from 'next/navigation'
import { getDemoProductById, getDemoCategoryBySlug, getDemoProducts } from '@/lib/demo-data'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { getCustomerSession } from '@/lib/utils/customer-session'
import { AddToCartButton } from '@/components/add-to-cart-button'
import { WishlistButton } from '@/components/wishlist-button'
import { ProductImageGallery } from '@/components/product-image-gallery'
import { ProductReviews } from '@/components/product-reviews'
import { ArrowLeft, ShoppingCart, Heart, Star, Truck, Shield, Banknote, Coffee } from 'lucide-react'

export default async function ProductPage({
  params,
}: {
  params: { productId: string }
}) {
  // Get tenant from domain
  let { tenant, storeSlug } = await getTenantFromRequest()

  // Fallback to demo store if nothing found or storeSlug is empty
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

  // Fetch product from demo data
  const product = getDemoProductById(params.productId)
  
  if (!product) {
    notFound()
  }

  // Fetch category if product has category_id
  let category = null
  if (product.category_id) {
    const { getDemoCategories } = await import('@/lib/demo-data')
    const categories = getDemoCategories()
    category = categories.find(c => c.id === product.category_id) || null
  }

  // Fetch similar products from the same category (excluding current product)
  const { products: allProducts } = getDemoProducts({
    category: category?.slug,
    limit: 9,
  })
  const similarProducts = allProducts.filter(p => p.id !== product.id).slice(0, 8)

  // Handle images - can be JSON string, plain string, or array
  let images: string[] = []
  if (product.images) {
    if (typeof product.images === 'string') {
      try {
        const parsed = JSON.parse(product.images)
        images = Array.isArray(parsed) ? parsed : [product.images]
      } catch {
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

  // Parse payment methods
  let paymentMethods: string[] = ['CREDIT_CARD', 'COD'] // Default
  if (product.payment_methods) {
    try {
      paymentMethods = JSON.parse(product.payment_methods) as string[]
    } catch {
      // Use default if parsing fails
    }
  }
  const supportsCOD = paymentMethods.includes('COD')

  // Get shipping cost
  const shippingCost = product.shipping_cost 
    ? Number(product.shipping_cost) 
    : 0
  const isFreeShipping = shippingCost === 0
  const freeShippingThreshold = product.free_shipping_threshold 
    ? Number(product.free_shipping_threshold) 
    : null

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(storeSlug)
  const wishlistCount = await getWishlistCount(storeSlug)
  const customer = await getCustomerSession(storeSlug)

  // Fetch review data from demo data
  const { getProductRating } = await import('@/lib/demo-data')
  const ratingData = getProductRating(params.productId)
  const averageRating = ratingData.average
  const totalReviews = ratingData.count

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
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

      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center gap-2 text-sm text-gray-600">
          <Link href="/" className="hover:text-gray-900 transition-colors">
            Home
          </Link>
          {category && (
            <>
              <span>/</span>
              <Link href={`/category/${category.slug}`} className="hover:text-gray-900 transition-colors">
                {category.name}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-xs">{product.name}</span>
        </nav>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <ProductImageGallery
            images={images}
            productName={product.name}
            hasDiscount={hasDiscount}
            discountPercent={discountPercent}
            stock={product.stock}
            primaryColor={primaryColor}
          />

          {/* Product Info */}
          <div className="space-y-6">
            {category && (
              <Link href={`/category/${category.slug}`}>
                <Badge 
                  variant="outline" 
                  className="mb-2 hover:bg-gray-100 transition-colors"
                  style={{ borderColor: primaryColor, color: primaryColor }}
                >
                  {category.name}
                </Badge>
              </Link>
            )}
            
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">{product.name}</h1>
              
              {/* Rating */}
              {totalReviews > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                          i < Math.round(averageRating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                  <span className="text-sm text-gray-600">
                    {averageRating.toFixed(1)} ({totalReviews} {totalReviews === 1 ? 'review' : 'reviews'})
                  </span>
              </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-4 mb-6">
                <p className="text-4xl font-bold" style={{ color: primaryColor }}>
                  ${Number(product.price).toFixed(2)}
                </p>
                {hasDiscount && (
                  <>
                    <p className="text-2xl text-gray-400 line-through">
                      ${Number(product.compare_price).toFixed(2)}
                    </p>
                    <Badge className="bg-red-500 text-white">
                      Save ${(Number(product.compare_price) - Number(product.price)).toFixed(2)}
                    </Badge>
                  </>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Stock Info */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Stock Available:</span>
                  <span className="font-semibold text-gray-900">
                    {product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}
                  </span>
                </div>
                {product.sku && (
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-600">SKU:</span>
                    <span className="font-mono text-sm text-gray-900">{product.sku}</span>
                  </div>
                )}
              </div>

              {/* Add to Cart */}
              <div className="space-y-4">
                <div className="flex gap-4">
                  <AddToCartButton
                    storeSlug={storeSlug}
                    productId={product.id}
                    stock={product.stock}
                    primaryColor={primaryColor}
                  />
                  <WishlistButton
                    storeSlug={storeSlug}
                    productId={product.id}
                    primaryColor={primaryColor}
                    variant="outline"
                    size="lg"
                    className="px-6 py-6 rounded-full hover:scale-105 transition-transform"
                  />
                </div>

                {/* Features */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t">
                  {isFreeShipping ? (
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-green-100">
                        <Truck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Free Shipping</p>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full bg-green-100">
                        <Truck className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Shipping</p>
                        {freeShippingThreshold ? (
                          <p className="text-xs text-gray-500">Free on orders over ${freeShippingThreshold.toFixed(2)}</p>
                        ) : (
                          <p className="text-xs text-gray-500">${shippingCost.toFixed(2)}</p>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-full bg-blue-100">
                      <Shield className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Secure Payment</p>
                      <p className="text-xs text-gray-500">100% protected</p>
                    </div>
                  </div>
                  {supportsCOD && (
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-full" style={{ backgroundColor: `${primaryColor}20` }}>
                        <Banknote className="h-5 w-5" style={{ color: primaryColor }} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold">Cash on Delivery</p>
                        <p className="text-xs text-gray-500">Pay when you receive</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ProductReviews
          storeSlug={storeSlug}
          productId={product.id}
          isLoggedIn={!!customer}
          primaryColor={primaryColor}
        />
      </div>

      {/* Similar Products Section */}
      {similarProducts.length > 0 && (
        <section className="py-16 bg-gradient-to-b from-white to-gray-50 mt-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-sm sm:text-lg md:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <Star className="h-4 w-4 sm:h-6 sm:w-6 md:h-8 md:w-8 fill-yellow-400 text-yellow-400" />
                  Similar Products
                </h2>
                <p className="text-xs sm:text-sm md:text-base text-gray-600">
                  {category ? `More from ${category.name}` : 'You may also like'}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
              {(await Promise.all(similarProducts.map(async (similarProduct: any) => {
                // Handle images - can be JSON string, plain string, or array
                let similarImages: string[] = []
                if (similarProduct.images) {
                  if (typeof similarProduct.images === 'string') {
                    try {
                      const parsed = JSON.parse(similarProduct.images)
                      similarImages = Array.isArray(parsed) ? parsed : [similarProduct.images]
                    } catch {
                      similarImages = [similarProduct.images]
                    }
                  } else if (Array.isArray(similarProduct.images)) {
                    similarImages = similarProduct.images
                  }
                }
                const hasDiscount = similarProduct.compare_price && Number(similarProduct.compare_price) > Number(similarProduct.price)
                const discountPercent = hasDiscount 
                  ? Math.round(((Number(similarProduct.compare_price) - Number(similarProduct.price)) / Number(similarProduct.compare_price)) * 100)
                  : 0
                
                // Fetch review data for similar product from demo data
                const { getProductRating: getSimilarProductRating } = await import('@/lib/demo-data')
                const similarRatingData = getSimilarProductRating(similarProduct.id)
                const similarAverageRating = similarRatingData.average
                
                return { similarProduct, similarImages, hasDiscount, discountPercent, similarAverageRating }
              }))).map(({ similarProduct, similarImages, hasDiscount, discountPercent, similarAverageRating }) => (
                  <Link
                    key={similarProduct.id}
                    href={`/product/${similarProduct.id}`}
                    className="group w-full"
                  >
                    <Card className="hover:shadow-2xl transition-all duration-300 hover:scale-[1.02] overflow-hidden border-0 shadow-md h-full flex flex-col w-full">
                      <div className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden flex-shrink-0" style={{ position: 'relative' }}>
                        {similarImages[0] ? (
                          <>
                            <Image
                              src={similarImages[0]}
                              alt={similarProduct.name}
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
                        {similarProduct.stock > 0 && (
                          <Badge 
                            className="absolute top-3 left-3 bg-green-500 text-white border-0 shadow-lg"
                          >
                            In Stock
                          </Badge>
                        )}
                        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                          <WishlistButton
                            storeSlug={storeSlug}
                            productId={similarProduct.id}
                            primaryColor={primaryColor}
                            variant="ghost"
                            size="sm"
                            className="rounded-full shadow-lg bg-white/90 hover:bg-white"
                          />
                        </div>
                      </div>
                      <CardContent className="p-2 sm:p-3 md:p-5 space-y-1 sm:space-y-2 flex flex-col flex-1">
                        <h3 className="font-bold text-xs sm:text-sm md:text-base lg:text-lg text-gray-900 group-hover:text-gray-700 transition-colors line-clamp-2 min-h-[2.5rem] sm:min-h-[3.5rem]">
                          {similarProduct.name}
                        </h3>
                        {similarProduct.description && (
                          <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 line-clamp-2 flex-1">
                            {similarProduct.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-1 sm:pt-2 mt-auto">
                          <div className="flex items-baseline gap-1 sm:gap-2">
                            <p className="text-sm sm:text-lg md:text-xl lg:text-2xl font-bold" style={{ color: primaryColor }}>
                              ${Number(similarProduct.price).toFixed(2)}
                            </p>
                            {hasDiscount && (
                              <p className="text-[10px] sm:text-xs md:text-sm text-gray-400 line-through">
                                ${Number(similarProduct.compare_price).toFixed(2)}
                              </p>
                            )}
                          </div>
                        {similarAverageRating > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-3 w-3 sm:h-4 sm:w-4 fill-yellow-400 text-yellow-400" />
                            <span className="text-[10px] sm:text-xs md:text-sm text-gray-600">
                              {similarAverageRating.toFixed(1)}
                            </span>
                          </div>
                        )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
              ))}
            </div>
          </div>
        </section>
      )}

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
                Detailed product information, secure checkout, and simple returns to give your customers full confidence to buy.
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

