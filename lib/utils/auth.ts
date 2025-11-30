import { getMainDb } from '@/lib/db/main'
import bcrypt from 'bcryptjs'

/**
 * Hash a password using bcrypt
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

/**
 * Verify a password against a hash
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

/**
 * Verify admin credentials
 */
export async function verifyAdmin(email: string, password: string) {
  const mainDb = getMainDb()
  
  const admin = await mainDb.admin.findUnique({
    where: { email },
  })

  if (!admin) {
    return null
  }

  const isValid = await verifyPassword(password, admin.password)
  
  if (!isValid) {
    return null
  }

  // Return admin without password
  const { password: _, ...adminWithoutPassword } = admin
  return adminWithoutPassword
}

/**
 * Get admin by ID
 */
export async function getAdminById(id: string) {
  const mainDb = getMainDb()
  
  const admin = await mainDb.admin.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return admin
}

