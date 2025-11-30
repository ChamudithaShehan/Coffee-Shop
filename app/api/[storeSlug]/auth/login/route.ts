import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { loginCustomer } from '@/lib/demo-services/auth'
import { getDemoCustomerById } from '@/lib/demo-data'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    const body = await request.json()
    const validatedData = loginSchema.parse(body)

    // Get tenant
    const tenant = await getTenantBySlug(resolvedParams.storeSlug)
    if (!tenant) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Use demo auth service (always succeeds in demo mode)
    const result = loginCustomer(validatedData.email, validatedData.password)

    if (!result.success || !result.customerId) {
      return NextResponse.json(
        { error: 'Failed to login' },
        { status: 500 }
      )
    }

    // Get customer details
    const customer = getDemoCustomerById(result.customerId)
    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Create a simple session token (no JWT needed for demo)
    const token = `demo-customer-${result.customerId}-${randomUUID()}`

    // Parse customer name into first and last name
    const nameParts = customer.name.split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''

    // Create response with cookie
    const response = NextResponse.json(
      { 
        success: true,
        customer: {
          id: customer.id,
          email: customer.email,
          firstName: firstName,
          lastName: lastName,
        }
      },
      { status: 200 }
    )

    // Set HTTP-only cookie (store-specific)
    response.cookies.set(`customer-token-${resolvedParams.storeSlug}`, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: '/',
    })

    return response
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Customer login error:', error)
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    )
  }
}

