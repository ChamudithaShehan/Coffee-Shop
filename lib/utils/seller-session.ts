import { cookies } from 'next/headers'
import { getDemoStore } from '@/lib/demo-data'

export interface SellerSession {
  id: string
  email: string
  name: string | null
  storeId: string
  storeSlug: string
}

/**
 * Get current seller session from cookie (demo mode - always returns demo seller)
 */
export async function getSellerSession(): Promise<SellerSession | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get('seller-token')?.value

    // For demo mode: if there's a seller-token cookie, return demo seller session
    // This allows access to seller dashboard without real authentication
    if (token) {
      const demoStore = getDemoStore()
      return {
        id: 'demo-seller-1',
        email: 'seller@example.com',
        name: 'Demo Seller',
        storeId: demoStore.id,
        storeSlug: demoStore.storeSlug,
      }
    }

      return null
  } catch (error) {
    console.error('Seller session verification error:', error)
    return null
  }
}






