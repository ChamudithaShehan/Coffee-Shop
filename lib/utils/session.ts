import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'
import { getAdminById } from './auth'

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || process.env.SESSION_SECRET || 'your-secret-key-change-in-production'
)

export interface AdminSession {
  id: string
  email: string
  name: string | null
}

/**
 * Get current admin session from cookie
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('admin-token')?.value

    if (!token) {
      return null
    }

    // Verify JWT token
    const { payload } = await jwtVerify(token, secret)
    
    if (payload.type !== 'admin' || !payload.id) {
      return null
    }

    // Get admin from database to ensure it still exists
    const admin = await getAdminById(payload.id as string)
    
    if (!admin) {
      return null
    }

    return {
      id: admin.id,
      email: admin.email,
      name: admin.name,
    }
  } catch (error) {
    console.error('Session verification error:', error)
    return null
  }
}

