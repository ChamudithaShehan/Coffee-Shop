import bcrypt from 'bcryptjs'
import { getMainDb } from '@/lib/db/main'

/**
 * Verify password against hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Verify seller credentials
 */
export async function verifySeller(email: string, password: string) {
  try {
    const mainDb = getMainDb()
    
    console.log('[Seller Auth] Looking up seller:', email)
    
    const seller = await mainDb.seller.findUnique({
      where: { email },
      include: { store: true },
    })

    if (!seller) {
      console.log('[Seller Auth] Seller not found:', email)
      return null
    }

    console.log('[Seller Auth] Seller found:', {
      id: seller.id,
      email: seller.email,
      isActive: seller.isActive,
      hasStore: !!seller.store,
      storeSlug: seller.store?.storeSlug,
      storeActive: seller.store?.isActive
    })

    if (!seller.isActive) {
      console.log('[Seller Auth] Seller account is inactive')
      return null
    }

    if (!seller.store) {
      console.log('[Seller Auth] Seller has no associated store')
      return null
    }

    if (!seller.store.isActive) {
      console.log('[Seller Auth] Store is inactive:', seller.store.storeSlug)
      return null
    }

    console.log('[Seller Auth] Verifying password...')
    const isValid = await verifyPassword(password, seller.password)
    
    if (!isValid) {
      console.log('[Seller Auth] Password verification failed')
      return null
    }

    console.log('[Seller Auth] Password verified successfully')
    
    // Return seller without password
    const { password: _, ...sellerWithoutPassword } = seller
    return sellerWithoutPassword
  } catch (error) {
    console.error('[Seller Auth] Error verifying seller:', error)
    return null
  }
}

/**
 * Get seller by ID
 */
export async function getSellerById(id: string) {
  const mainDb = getMainDb()
  
  return await mainDb.seller.findUnique({
    where: { id },
    include: { store: true },
  })
}





