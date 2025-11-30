import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { registerCustomer, getCustomerFromSession } from '@/lib/demo-services/auth'
import { getDemoCustomers } from '@/lib/demo-data'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    const body = await request.json()
    const validatedData = registerSchema.parse(body)

    // Get tenant
    const tenant = await getTenantBySlug(resolvedParams.storeSlug)
    if (!tenant) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Check if customer already exists (in demo data)
    const { customers } = getDemoCustomers()
    const exists = customers.some(c => c.email.toLowerCase() === validatedData.email.toLowerCase())
    if (exists) {
      return NextResponse.json(
        { error: 'An account with this email already exists' },
        { status: 409 }
      )
    }

    // Create customer using demo auth service
    const fullName = [validatedData.firstName, validatedData.lastName].filter(Boolean).join(' ') || validatedData.email.split('@')[0]
    const result = registerCustomer({
      name: fullName,
      email: validatedData.email,
      password: validatedData.password,
    })

    if (!result.success || !result.customerId) {
      return NextResponse.json(
        { error: 'Failed to create account' },
        { status: 500 }
      )
    }

    // Get customer from session to get details
    const customerData = getCustomerFromSession(result.sessionId || '')
    if (!customerData) {
      return NextResponse.json(
        { error: 'Failed to create account' },
        { status: 500 }
      )
    }

    // Create a simple session token (no JWT needed for demo)
    const token = `demo-customer-${result.customerId}-${randomUUID()}`

    // Parse customer name into first and last name
    const nameParts = customerData.name.split(' ')
    const firstName = nameParts[0] || ''
    const lastName = nameParts.slice(1).join(' ') || ''

    // Create response with cookie
    const response = NextResponse.json(
      { 
        success: true,
        customer: {
          id: result.customerId,
          email: customerData.email,
          firstName: firstName,
          lastName: lastName,
        }
      },
      { status: 201 }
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

    console.error('Customer registration error:', error)
    return NextResponse.json(
      { error: 'Failed to create account' },
      { status: 500 }
    )
  }
}

