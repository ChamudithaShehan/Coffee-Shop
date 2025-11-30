import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getDemoCustomers } from '@/lib/demo-data'
import { z } from 'zod'
import { demoOTPStorage } from './forgot-password'

const resetPasswordSchema = z.object({
  email: z.string().email(),
  otp: z.string().min(6).max(6).regex(/^\d+$/, 'OTP must be 6 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ storeSlug: string }> | { storeSlug: string } }
) {
  try {
    // Handle both Promise and direct params (Next.js 15 compatibility)
    const resolvedParams = params instanceof Promise ? await params : params
    
    const body = await request.json()
    const validatedData = resetPasswordSchema.parse(body)

    // Get tenant
    const tenant = await getTenantBySlug(resolvedParams.storeSlug)
    if (!tenant) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Trim and clean OTP code
    const otpCode = validatedData.otp.trim().replace(/\s/g, '')
    
    // Verify OTP from demo storage
    const otpKey = `${resolvedParams.storeSlug}:${validatedData.email.toLowerCase()}`
    const storedOTP = demoOTPStorage.get(otpKey)
    
    if (!storedOTP || storedOTP.code !== otpCode || storedOTP.expiresAt < new Date()) {
      return NextResponse.json(
        { error: 'Invalid or expired OTP code. Please request a new code.' },
        { status: 400 }
      )
    }

    // Check if customer exists in demo data
    const { customers } = getDemoCustomers({})
    const customer = customers.find(c => c.email.toLowerCase() === validatedData.email.toLowerCase())

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Remove OTP after successful verification
    demoOTPStorage.delete(otpKey)

    // In demo mode, password is "updated" (but not actually stored since we don't validate passwords)
    return NextResponse.json(
      { 
        success: true,
        message: 'Password has been reset successfully. You can now login with your new password.'
      },
      { status: 200 }
    )
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      )
    }

    console.error('Error in reset password:', error)
    return NextResponse.json(
      { error: 'An error occurred. Please try again later.' },
      { status: 500 }
    )
  }
}
