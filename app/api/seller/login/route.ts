import { NextRequest, NextResponse } from 'next/server'
import { loginSeller } from '@/lib/demo-services/auth'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = loginSchema.parse(body)

    // Use demo auth service (always succeeds in demo mode)
    const result = loginSeller(validatedData.email, validatedData.password)

    if (!result.success || !result.sellerId || !result.storeSlug) {
      return NextResponse.json(
        { error: 'Failed to login' },
        { status: 500 }
      )
    }

    // Create a simple session token (no JWT needed for demo)
    const token = `demo-seller-${result.sellerId}-${randomUUID()}`

    console.log('[Seller Login] Token created successfully')

    // Create response with cookie
    const response = NextResponse.json(
      { 
        success: true,
        seller: {
          id: result.sellerId,
          email: validatedData.email,
          name: 'Demo Seller',
          storeSlug: result.storeSlug,
        }
      },
      { status: 200 }
    )
    
    // Set HTTP-only cookie
    response.cookies.set('seller-token', token, {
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

    console.error('Seller login error:', error)
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    )
  }
}





