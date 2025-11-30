import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

/**
 * Simplified middleware for demo mode
 * No database dependencies, just basic routing
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hostname = request.headers.get('host') || ''
  const mainDomain = process.env.NEXT_PUBLIC_MAIN_DOMAIN || 'braintisa.com'
  
  // Initialize request headers
  const requestHeaders = new Headers(request.headers)

  // For demo: Allow access to dashboard and seller routes (no auth required)
  // In production, you would add authentication checks here

  // Skip middleware for static files and API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next()
  }

  // Set tenant lookup headers for store pages
  // For demo mode: Always set a valid store slug ('coffee-shop')
  // Support both root (/) and /coffee-shop routes
  const demoStoreSlug = 'coffee-shop'
  
  // Check if path starts with a potential store slug
  const pathParts = pathname.split('/').filter(Boolean)
  let storeSlug = demoStoreSlug // Default to demo store
  
  // If path starts with a segment that might be a store slug (and it's not a reserved path)
  if (pathParts.length > 0) {
    const firstSegment = pathParts[0]
    // Reserved paths that are NOT store slugs
    const reservedPaths = ['api', 'seller', 'account', 'admin', 'dashboard', '_next']
    
    if (!reservedPaths.includes(firstSegment)) {
      // Check if it's 'coffee-shop' or use it as store slug
      if (firstSegment === 'coffee-shop') {
        storeSlug = 'coffee-shop'
      } else {
        // For other segments, still use demo store slug for demo mode
        storeSlug = demoStoreSlug
      }
    }
  }
  
  // Always set the store slug header
  requestHeaders.set('x-store-slug', storeSlug)
  requestHeaders.set('x-tenant-lookup-type', 'slug')
  requestHeaders.set('x-custom-domain', hostname)

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}

