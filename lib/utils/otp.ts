import { getTenantDatabase, type TenantConfig } from '@/lib/tenant'
import { randomUUID } from 'crypto'

/**
 * Generate a 6-digit OTP code
 */
export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

/**
 * Store OTP code in database
 */
export async function storeOTP(
  tenant: TenantConfig,
  email: string,
  code: string,
  storeSlug: string,
  expiresInMinutes: number = 10
): Promise<void> {
  const db = getTenantDatabase(tenant)
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000)
  const otpId = randomUUID()
  
  // Delete any existing OTPs for this email
  await db.$executeRawUnsafe(`
    DELETE FROM password_reset_otps WHERE email = ?
  `, email.toLowerCase().trim())
  
  // Insert new OTP
  await db.$executeRawUnsafe(`
    INSERT INTO password_reset_otps (id, email, code, store_slug, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?, NOW())
  `, otpId, email.toLowerCase().trim(), code, storeSlug, expiresAt)
  
  // Clean up expired OTPs older than 1 hour
  await db.$executeRawUnsafe(`
    DELETE FROM password_reset_otps WHERE expires_at < DATE_SUB(NOW(), INTERVAL 1 HOUR)
  `).catch(() => {
    // Ignore errors if table doesn't exist yet
  })
}

/**
 * Verify OTP code from database
 */
export async function verifyOTP(
  tenant: TenantConfig,
  email: string,
  code: string,
  storeSlug: string
): Promise<boolean> {
  const db = getTenantDatabase(tenant)
  const emailKey = email.toLowerCase().trim()
  const codeTrimmed = code.trim().replace(/\s/g, '')
  
  try {
    const otps = await db.$queryRawUnsafe(`
      SELECT id, code, store_slug, expires_at
      FROM password_reset_otps
      WHERE email = ? AND expires_at > NOW()
      ORDER BY created_at DESC
      LIMIT 1
    `, emailKey) as Array<{
      id: string
      code: string
      store_slug: string
      expires_at: Date
    }>
    
    if (otps.length === 0) {
      console.log('OTP not found in database or expired')
      return false
    }
    
    const otp = otps[0]
    
    if (otp.store_slug !== storeSlug) {
      console.log('Store slug mismatch:', otp.store_slug, 'vs', storeSlug)
      return false
    }
    
    if (otp.code !== codeTrimmed) {
      console.log('OTP code mismatch:', otp.code, 'vs', codeTrimmed)
      return false
    }
    
    // Delete OTP after successful verification
    await db.$executeRawUnsafe(`
      DELETE FROM password_reset_otps WHERE id = ?
    `, otp.id)
    
    console.log('OTP verified successfully')
    return true
  } catch (error: any) {
    // If table doesn't exist, return false
    if (error?.code === 'P2010' && error?.meta?.code === '1146') {
      console.log('OTP table does not exist')
      return false
    }
    console.error('Error verifying OTP:', error)
    return false
  }
}

/**
 * Remove OTP from database (after successful password reset)
 */
export async function removeOTP(tenant: TenantConfig, email: string): Promise<void> {
  const db = getTenantDatabase(tenant)
  try {
    await db.$executeRawUnsafe(`
      DELETE FROM password_reset_otps WHERE email = ?
    `, email.toLowerCase().trim())
  } catch (error: any) {
    // Ignore errors if table doesn't exist
    if (error?.code !== 'P2010' || error?.meta?.code !== '1146') {
      console.error('Error removing OTP:', error)
    }
  }
}

