import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getDemoCustomers } from '@/lib/demo-data'
import { z } from 'zod'

const forgotPasswordSchema = z.object({
  email: z.string().email(),
})

// In-memory OTP storage for demo
const demoOTPStorage = new Map<string, { code: string; expiresAt: Date }>()

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    const body = await request.json()
    const validatedData = forgotPasswordSchema.parse(body)

    // Get tenant
    const tenant = await getTenantBySlug(resolvedParams.storeSlug)
    if (!tenant) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Check if customer exists in demo data
    const { customers } = getDemoCustomers({})
    const customer = customers.find(c => c.email.toLowerCase() === validatedData.email.toLowerCase())
    
    if (!customer) {
      // In demo mode, still return success to prevent email enumeration
      return NextResponse.json(
        { success: true, message: 'If an account exists with this email, a password reset code has been sent.' },
        { status: 200 }
      )
    }

    // Generate OTP for demo (always 123456 for demo purposes)
    const otpCode = '123456'
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes
    
    demoOTPStorage.set(`${resolvedParams.storeSlug}:${validatedData.email.toLowerCase()}`, {
      code: otpCode,
      expiresAt,
    })

    // In demo mode, return success (no actual email sent)
    return NextResponse.json(
      { 
        success: true, 
        message: 'Password reset code sent. For demo: use code 123456',
        demoCode: '123456' // Only in demo mode
      },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    console.error('Forgot password error:', error)
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    )
  }
}

// Export OTP storage for use in reset-password route
export { demoOTPStorage }
