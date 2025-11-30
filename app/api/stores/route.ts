import { NextRequest, NextResponse } from 'next/server'
import { createStore, getAllStores, type CreateStoreInput } from '@/lib/services/store-service'
import { z } from 'zod'

const createStoreSchema = z.object({
  storeName: z.string().min(3).max(50),
  businessName: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  logoUrl: z.string().url().optional().nullable(),
  heroTitle: z.string().optional().nullable(),
  heroSubtitle: z.string().optional().nullable(),
  heroImageUrl: z.string().url().optional().nullable(),
  refundPolicyUrl: z.string().url().optional().nullable(),
  privacyPolicyUrl: z.string().url().optional().nullable(),
  termsUrl: z.string().url().optional().nullable(),
  customDomain: z.string().optional().nullable(),
  payhereMerchantId: z.string().optional().nullable(),
  payhereSecretId: z.string().optional().nullable(),
  dbHost: z.string().optional().nullable(),
  dbPort: z.number().int().min(1).max(65535).optional().nullable(),
  dbUser: z.string().optional().nullable(),
  dbPassword: z.string().optional().nullable(),
  sellerEmail: z.string().email().optional().nullable(),
  sellerPassword: z.string().min(6).optional().nullable(),
  sellerName: z.string().optional().nullable(),
  storeEmail: z.string().email().optional().nullable(),
  storeEmailAppPassword: z.string().optional().nullable(),
})

export async function GET() {
  try {
    const stores = await getAllStores()
    return NextResponse.json({ stores })
  } catch (error) {
    console.error('Error fetching stores:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stores' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createStoreSchema.parse(body)
    
    // Validate that if sellerEmail is provided, sellerPassword must also be provided
    if (validatedData.sellerEmail && !validatedData.sellerPassword) {
      return NextResponse.json(
        { error: 'Seller password is required when seller email is provided' },
        { status: 400 }
      )
    }
    
    // Validate that if sellerPassword is provided, sellerEmail must also be provided
    if (validatedData.sellerPassword && !validatedData.sellerEmail) {
      return NextResponse.json(
        { error: 'Seller email is required when seller password is provided' },
        { status: 400 }
      )
    }
    
    // Validate that if storeEmail is provided, storeEmailAppPassword must also be provided
    if (validatedData.storeEmail && !validatedData.storeEmailAppPassword) {
      return NextResponse.json(
        { error: 'Gmail App Password is required when Gmail address is provided' },
        { status: 400 }
      )
    }
    
    // Validate that if storeEmailAppPassword is provided, storeEmail must also be provided
    if (validatedData.storeEmailAppPassword && !validatedData.storeEmail) {
      return NextResponse.json(
        { error: 'Gmail address is required when Gmail App Password is provided' },
        { status: 400 }
      )
    }
    
    // Convert null values to undefined for TypeScript compatibility
    const createData: CreateStoreInput = {
      storeName: validatedData.storeName,
      businessName: validatedData.businessName || undefined,
      primaryColor: validatedData.primaryColor || undefined,
      logoUrl: validatedData.logoUrl || undefined,
      heroTitle: validatedData.heroTitle || undefined,
      heroSubtitle: validatedData.heroSubtitle || undefined,
      heroImageUrl: validatedData.heroImageUrl || undefined,
      customDomain: validatedData.customDomain || undefined,
      payhereMerchantId: validatedData.payhereMerchantId || undefined,
      payhereSecretId: validatedData.payhereSecretId || undefined,
      dbHost: validatedData.dbHost || undefined,
      dbPort: validatedData.dbPort || undefined,
      dbUser: validatedData.dbUser || undefined,
      dbPassword: validatedData.dbPassword || undefined,
      sellerEmail: validatedData.sellerEmail || undefined,
      sellerPassword: validatedData.sellerPassword || undefined,
      sellerName: validatedData.sellerName || undefined,
      storeEmail: validatedData.storeEmail || undefined,
      storeEmailAppPassword: validatedData.storeEmailAppPassword || undefined,
    }
    
    const store = await createStore(createData)
    
    return NextResponse.json({ store }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Error creating store:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create store' },
      { status: 500 }
    )
  }
}

