import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug, getTenantByDomain } from '@/lib/tenant'

/**
 * API route to get tenant info (can be called from middleware via fetch)
 * This runs on Node.js runtime, not Edge
 */
export const runtime = 'nodejs'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const slug = searchParams.get('slug')
  const domain = searchParams.get('domain')

  try {
    let tenant = null

    if (domain) {
      tenant = await getTenantByDomain(domain)
    } else if (slug) {
      tenant = await getTenantBySlug(slug)
    }

    if (!tenant) {
      return NextResponse.json({ error: 'Tenant not found' }, { status: 404 })
    }

    return NextResponse.json({ tenant })
  } catch (error) {
    console.error('Error fetching tenant:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

