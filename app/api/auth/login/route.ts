import { NextRequest, NextResponse } from 'next/server'
import { verifyAdmin } from '@/lib/utils/auth'
import { z } from 'zod'
import { SignJWT } from 'jose'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || process.env.SESSION_SECRET || 'your-secret-key-change-in-production'
)

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = loginSchema.parse(body)

    // Verify admin credentials
    const admin = await verifyAdmin(validatedData.email, validatedData.password)

    if (!admin) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Create JWT token
    const token = await new SignJWT({ 
      id: admin.id,
      email: admin.email,
      type: 'admin'
    })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(secret)

    // Create response with cookie
    const response = NextResponse.json(
      { 
        success: true,
        admin: {
          id: admin.id,
          email: admin.email,
          name: admin.name,
        }
      },
      { status: 200 }
    )

    // Set HTTP-only cookie
    response.cookies.set('admin-token', token, {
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

    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    )
  }
}

