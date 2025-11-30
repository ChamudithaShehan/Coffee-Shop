import bcrypt from 'bcryptjs'
import { randomUUID } from 'crypto'
import { getTenantDatabase } from '@/lib/tenant'
import type { TenantConfig } from '@/lib/tenant'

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
 * Verify customer credentials
 */
export async function verifyCustomer(
  tenant: TenantConfig,
  email: string,
  password: string
) {
  const db = getTenantDatabase(tenant)
  
  const customers = await db.$queryRaw<Array<{
    id: string
    email: string
    password: string | null
    first_name: string | null
    last_name: string | null
  }>>`
    SELECT id, email, password, first_name, last_name 
    FROM customers 
    WHERE email = ${email} 
    LIMIT 1
  `.catch(() => [])

  if (customers.length === 0 || !customers[0].password) {
    return null
  }

  const customer = customers[0]
  const isValid = await verifyPassword(password, customer.password!)
  
  if (!isValid) {
    return null
  }

  // Return customer without password
  return {
    id: customer.id,
    email: customer.email,
    firstName: customer.first_name,
    lastName: customer.last_name,
  }
}

/**
 * Get customer by ID
 */
export async function getCustomerById(tenant: TenantConfig, id: string) {
  const db = getTenantDatabase(tenant)
  
  const customers = await db.$queryRaw<Array<{
    id: string
    email: string
    first_name: string | null
    last_name: string | null
    phone: string | null
  }>>`
    SELECT id, email, first_name, last_name, phone 
    FROM customers 
    WHERE id = ${id} 
    LIMIT 1
  `.catch(() => [])

  if (customers.length === 0) {
    return null
  }

  return customers[0]
}

/**
 * Check if customer with email exists
 */
export async function customerExists(tenant: TenantConfig, email: string): Promise<boolean> {
  const db = getTenantDatabase(tenant)
  
  const customers = await db.$queryRaw<Array<{ id: string }>>`
    SELECT id FROM customers WHERE email = ${email} LIMIT 1
  `.catch(() => [])

  return customers.length > 0
}

/**
 * Create a new customer
 */
export async function createCustomer(
  tenant: TenantConfig,
  email: string,
  password: string,
  firstName?: string,
  lastName?: string
) {
  const db = getTenantDatabase(tenant)
  const hashedPassword = await hashPassword(password)
  const customerId = randomUUID()
  
  // MySQL doesn't support RETURNING, so we insert and then query
  await db.$queryRawUnsafe(`
    INSERT INTO customers (id, email, password, first_name, last_name, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, NOW(), NOW())
  `, customerId, email, hashedPassword, firstName || null, lastName || null)

  return {
    id: customerId,
    email,
    firstName: firstName || null,
    lastName: lastName || null,
  }
}

