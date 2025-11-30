import { getMainDb } from '../db/main'
import { createDatabase, runTenantMigration } from '../utils/db-creation'
import bcrypt from 'bcryptjs'

export interface CreateStoreInput {
  storeName: string
  businessName?: string
  primaryColor?: string
  logoUrl?: string
  heroTitle?: string
  heroSubtitle?: string
  heroImageUrl?: string
  refundPolicyUrl?: string
  privacyPolicyUrl?: string
  termsUrl?: string
  customDomain?: string
  payhereMerchantId?: string
  payhereSecretId?: string
  dbHost?: string
  dbPort?: number
  dbUser?: string
  dbPassword?: string
  sellerEmail?: string
  sellerPassword?: string
  sellerName?: string
  storeEmail?: string
  storeEmailAppPassword?: string
}

/**
 * Generate a URL-friendly slug from store name
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '_') // Replace spaces and hyphens with underscores
    .replace(/^-+|-+$/g, '') // Remove leading/trailing hyphens
}

/**
 * Generate database name from store name
 */
function generateDbName(storeName: string): string {
  const slug = generateSlug(storeName)
  return `${slug}_db`
}

/**
 * Validate store name
 */
function validateStoreName(storeName: string): { valid: boolean; error?: string } {
  if (!storeName || storeName.trim().length === 0) {
    return { valid: false, error: 'Store name is required' }
  }

  if (storeName.length < 3) {
    return { valid: false, error: 'Store name must be at least 3 characters' }
  }

  if (storeName.length > 50) {
    return { valid: false, error: 'Store name must be less than 50 characters' }
  }

  // Check for valid characters (alphanumeric, spaces, hyphens, underscores)
  if (!/^[a-zA-Z0-9\s_-]+$/.test(storeName)) {
    return { valid: false, error: 'Store name can only contain letters, numbers, spaces, hyphens, and underscores' }
  }

  return { valid: true }
}

/**
 * Create a new store with automatic database creation
 */
export async function createStore(input: CreateStoreInput) {
  const mainDb = getMainDb()

  // Validate store name
  const validation = validateStoreName(input.storeName)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  // Generate slug and database name
  const storeSlug = generateSlug(input.storeName)
  const dbName = generateDbName(input.storeName)

  // Check if store name already exists
  const existingStore = await mainDb.store.findFirst({
    where: {
      OR: [
        { storeName: input.storeName },
        { storeSlug },
        { dbName },
      ],
    },
  })

  if (existingStore) {
    if (existingStore.storeName === input.storeName) {
      throw new Error('Store name already exists')
    }
    if (existingStore.storeSlug === storeSlug) {
      throw new Error('Store slug already exists')
    }
    if (existingStore.dbName === dbName) {
      throw new Error('Database name already exists')
    }
  }

  // Check custom domain uniqueness if provided
  if (input.customDomain) {
    const existingDomain = await mainDb.store.findUnique({
      where: { customDomain: input.customDomain },
    })
    if (existingDomain) {
      throw new Error('Custom domain already in use')
    }
  }

  try {
    // Prepare database connection config (use store-specific if provided)
    const dbConfig = (input.dbHost && input.dbUser && input.dbPassword) ? {
      host: input.dbHost,
      port: input.dbPort || 3306,
      user: input.dbUser,
      password: input.dbPassword,
    } : undefined

    // Create the database
    await createDatabase(dbName, dbConfig)

    // Run initial schema migration
    await runTenantMigration(dbName, dbConfig)

    // Create store record in main database
    const store = await mainDb.store.create({
      data: {
        storeName: input.storeName,
        storeSlug,
        dbName,
        businessName: input.businessName || input.storeName,
        customDomain: input.customDomain || null,
        primaryColor: input.primaryColor || '#3b82f6',
        logoUrl: input.logoUrl || null,
        heroTitle: input.heroTitle || null,
        heroSubtitle: input.heroSubtitle || null,
        heroImageUrl: input.heroImageUrl || null,
        refundPolicyUrl: input.refundPolicyUrl || null,
        privacyPolicyUrl: input.privacyPolicyUrl || null,
        termsUrl: input.termsUrl || null,
        payhereMerchantId: input.payhereMerchantId || null,
        payhereSecretId: input.payhereSecretId || null,
        storeEmail: input.storeEmail || null,
        storeEmailAppPassword: input.storeEmailAppPassword || null,
        dbHost: input.dbHost || null,
        dbPort: input.dbPort || null,
        dbUser: input.dbUser || null,
        dbPassword: input.dbPassword || null,
        isActive: true,
      },
    })

    // Initialize billing for new store
    const now = new Date()
    const nextBillingDate = new Date(now)
    nextBillingDate.setMonth(nextBillingDate.getMonth() + 1)
    
    const paymentDueDate = new Date(nextBillingDate)
    paymentDueDate.setDate(paymentDueDate.getDate() + 3)

    await mainDb.store.update({
      where: { id: store.id },
      data: {
        billingStatus: 'PENDING',
        nextBillingDate: nextBillingDate,
        paymentDueDate: paymentDueDate,
      },
    })

    // Create seller account if email and password are provided
    if (input.sellerEmail && input.sellerPassword) {
      // Check if seller email already exists
      const existingSeller = await mainDb.seller.findUnique({
        where: { email: input.sellerEmail },
      })

      if (existingSeller) {
        console.warn(`Seller with email ${input.sellerEmail} already exists. Skipping seller creation.`)
      } else {
        // Hash password
        const hashedPassword = await bcrypt.hash(input.sellerPassword, 10)

        // Create seller
        await mainDb.seller.create({
          data: {
            email: input.sellerEmail,
            password: hashedPassword,
            name: input.sellerName || null,
            storeId: store.id,
            isActive: true,
          },
        })

        console.log(`✅ Seller account created: ${input.sellerEmail}`)
      }
    }

    return store
  } catch (error) {
    // If store creation fails, try to clean up the database
    // (In production, you might want to keep it for debugging)
    console.error('Error creating store:', error)
    throw error
  }
}

/**
 * Update store configuration
 */
export async function updateStore(storeId: string, input: Partial<CreateStoreInput>) {
  const mainDb = getMainDb()

  const updateData: any = {}

  if (input.businessName !== undefined) updateData.businessName = input.businessName
  if (input.primaryColor !== undefined) updateData.primaryColor = input.primaryColor
  if (input.logoUrl !== undefined) updateData.logoUrl = input.logoUrl
  if (input.heroTitle !== undefined) updateData.heroTitle = input.heroTitle
  if (input.heroSubtitle !== undefined) updateData.heroSubtitle = input.heroSubtitle
  if (input.heroImageUrl !== undefined) updateData.heroImageUrl = input.heroImageUrl

  if (input.customDomain !== undefined) {
    // Check if custom domain is already in use by another store
    if (input.customDomain) {
      const existingDomain = await mainDb.store.findFirst({
        where: {
          customDomain: input.customDomain,
          NOT: { id: storeId },
        },
      })
      if (existingDomain) {
        throw new Error('Custom domain already in use')
      }
    }
    updateData.customDomain = input.customDomain || null
  }

  const store = await mainDb.store.update({
    where: { id: storeId },
    data: updateData,
  })

  return store
}

/**
 * Get all stores
 */
export async function getAllStores() {
  const mainDb = getMainDb()
  return await mainDb.store.findMany({
    select: {
      id: true,
      storeName: true,
      storeSlug: true,
      businessName: true,
      customDomain: true,
      isActive: true,
      billingStatus: true,
      paymentDueDate: true,
      lastPaymentDate: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  })
}

/**
 * Get store by ID
 */
export async function getStoreById(storeId: string) {
  const mainDb = getMainDb()
  return await mainDb.store.findUnique({
    where: { id: storeId },
  })
}

