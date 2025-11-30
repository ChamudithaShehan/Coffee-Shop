import { getTenantBySlug } from '@/lib/tenant'
import { getProductRatings } from '@/lib/utils/reviews'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getCartCount, getWishlistCount } from '@/lib/utils/cart'
import { WishlistButton } from '@/components/wishlist-button'
import { ArrowLeft, ShoppingCart, Heart, Star, Coffee } from 'lucide-react'
import { FiltersWrapper } from './filters-wrapper'
import { Pagination } from './pagination'
import { getDemoProducts, getDemoCategories } from '@/lib/demo-data'

export default async function ProductsPage({
  params,
  searchParams,
}: {
  params: { storeSlug: string }
  searchParams: { 
    category?: string
    search?: string
    sort?: string
    minPrice?: string
    maxPrice?: string
    inStock?: string
    onSale?: string
    page?: string
  }
}) {
  const tenant = await getTenantBySlug(params.storeSlug)

  if (!tenant) {
    notFound()
  }

  const primaryColor = tenant.primaryColor || '#3b82f6'
  const cartCount = await getCartCount(params.storeSlug)
  const wishlistCount = await getWishlistCount(params.storeSlug)

  // Fetch categories from demo data
  const allCategories = getDemoCategories()
  const categories = allCategories.map(cat => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    description: cat.description,
    image_url: cat.image_url,
    created_at: cat.created_at,
  }))
  
  // Get selected category if filter is applied
  let selectedCategory: any = null
    if (searchParams.category) {
    selectedCategory = categories.find(c => c.slug === searchParams.category) || null
  }

  // Pagination
  const page = parseInt(searchParams.page || '1')
  const itemsPerPage = 12

  // Fetch products with filters from demo data
  const { products: allProducts, total: totalProducts } = getDemoProducts({
    category: selectedCategory?.slug,
    search: searchParams.search,
    minPrice: searchParams.minPrice ? parseFloat(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? parseFloat(searchParams.maxPrice) : undefined,
    inStock: searchParams.inStock === 'true',
    onSale: searchParams.onSale === 'true',
    sort: (searchParams.sort as any) || 'newest',
    limit: itemsPerPage,
    offset: (page - 1) * itemsPerPage,
  })

  const products = allProducts
  const totalPages = Math.ceil(totalProducts / itemsPerPage)

  // Fetch ratings for all products
  const productRatings = products.length > 0 
    ? await getProductRatings(tenant, products.map((p: any) => p.id))
    : {}

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link href={`/${params.storeSlug}`} className="flex items-center gap-3 group">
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
              <Link href={`/${params.storeSlug}`}>
                <Button variant="ghost" className="hover:scale-105 transition-transform px-2 sm:px-4">
                  <ArrowLeft className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back to Store</span>
                </Button>
              </Link>
              <Link href={`/${params.storeSlug}/wishlist`}>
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
              <Link href={`/${params.storeSlug}/cart`}>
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

      {/* Page Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <nav className="flex items-center gap-2 text-[10px] sm:text-xs md:text-sm text-gray-600 mb-6">
            <Link href={`/${params.storeSlug}`} className="hover:text-gray-900 transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-gray-900 font-medium">All Products</span>
          </nav>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-sm sm:text-xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">All Products</h1>
              <p className="text-xs sm:text-sm md:text-base text-gray-600">
                {products.length} {products.length === 1 ? 'product' : 'products'} available
                {selectedCategory && ` in ${selectedCategory.name}`}
              </p>
            </div>
          </div>

          {/* Filters and Search */}
          <FiltersWrapper categories={categories} primaryColor={primaryColor} />
        </div>

        {/* Main Content */}
        <div className="flex gap-8">
          {/* Sidebar is controlled by FiltersWrapper - no separate rendering needed */}

          {/* Products Grid */}
          <div className="flex-1 min-w-0 w-full lg:w-auto">
            {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-3xl sm:text-4xl md:text-6xl mb-4">🔍</div>
            <h2 className="text-xs sm:text-sm md:text-lg lg:text-2xl font-bold text-gray-900 mb-2">No products found</h2>
            <p className="text-[10px] sm:text-xs md:text-sm text-gray-500 mb-6">
              {searchParams.search || selectedCategory
                ? 'Try adjusting your filters or search terms'
                : 'No products available yet'}
            </p>
            <Link href={`/${params.storeSlug}`}>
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
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
            {products.map((product: any) => {
              const images = typeof product.images === 'string' 
                ? JSON.parse(product.images || '[]') as string[]
                : (product.images || [])
              const hasDiscount = product.compare_price && Number(product.compare_price) > Number(product.price)
              const discountPercent = hasDiscount 
                ? Math.round(((Number(product.compare_price) - Number(product.price)) / Number(product.compare_price)) * 100)
                : 0
              const rating = productRatings[product.id] || { averageRating: 0, totalReviews: 0 }
              
              return (
                <Link
                  key={product.id}
                  href={`/${params.storeSlug}/product/${product.id}`}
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
                          storeSlug={params.storeSlug}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                totalProducts={totalProducts}
                itemsPerPage={itemsPerPage}
                primaryColor={primaryColor}
              />
            )}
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
                <li><Link href={`/${params.storeSlug}`} className="hover:text-white transition-colors">Home</Link></li>
                <li><Link href={`/${params.storeSlug}/products`} className="hover:text-white transition-colors">All Products</Link></li>
                <li><Link href={`/${params.storeSlug}/cart`} className="hover:text-white transition-colors">Cart</Link></li>
                <li><Link href={`/${params.storeSlug}/wishlist`} className="hover:text-white transition-colors">Wishlist</Link></li>
                <li><Link href={`/${params.storeSlug}/checkout`} className="hover:text-white transition-colors">Checkout</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">About</h4>
              <p className="text-gray-400 text-sm">
                Discover new arrivals, best sellers, and exclusive deals tailored for you. Your favorite products in one place.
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

