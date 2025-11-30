import { NextRequest, NextResponse } from 'next/server'
import { updateStore, getStoreById } from '@/lib/services/store-service'
import { z } from 'zod'

const updateStoreSchema = z.object({
  businessName: z.string().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  logoUrl: z.string().url().optional().nullable(),
  heroTitle: z.string().optional().nullable(),
  heroSubtitle: z.string().optional().nullable(),
  heroImageUrl: z.string().url().optional().nullable(),
  customDomain: z.string().optional().nullable(),
  payhereMerchantId: z.string().optional().nullable(),
  payhereSecretId: z.string().optional().nullable(),
  dbHost: z.string().optional().nullable(),
  dbPort: z.number().int().min(1).max(65535).optional().nullable(),
  dbUser: z.string().optional().nullable(),
  dbPassword: z.string().optional().nullable(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const store = await getStoreById(params.id)
    
    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }
    
    return NextResponse.json({ store })
  } catch (error) {
    console.error('Error fetching store:', error)
    return NextResponse.json(
      { error: 'Failed to fetch store' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const validatedData = updateStoreSchema.parse(body)
    
    // Convert null values to undefined for TypeScript compatibility
    const updateData: Partial<{
      businessName?: string
      primaryColor?: string
      logoUrl?: string
      heroTitle?: string
      heroSubtitle?: string
      heroImageUrl?: string
      customDomain?: string
      payhereMerchantId?: string
      payhereSecretId?: string
      dbHost?: string
      dbPort?: number
      dbUser?: string
      dbPassword?: string
    }> = {}
    
    if (validatedData.businessName !== undefined) updateData.businessName = validatedData.businessName
    if (validatedData.primaryColor !== undefined) updateData.primaryColor = validatedData.primaryColor
    if (validatedData.logoUrl !== undefined) updateData.logoUrl = validatedData.logoUrl || undefined
    if (validatedData.heroTitle !== undefined) updateData.heroTitle = validatedData.heroTitle || undefined
    if (validatedData.heroSubtitle !== undefined) updateData.heroSubtitle = validatedData.heroSubtitle || undefined
    if (validatedData.heroImageUrl !== undefined) updateData.heroImageUrl = validatedData.heroImageUrl || undefined
    if (validatedData.customDomain !== undefined) updateData.customDomain = validatedData.customDomain || undefined
    if (validatedData.payhereMerchantId !== undefined) updateData.payhereMerchantId = validatedData.payhereMerchantId || undefined
    if (validatedData.payhereSecretId !== undefined) updateData.payhereSecretId = validatedData.payhereSecretId || undefined
    if (validatedData.dbHost !== undefined) updateData.dbHost = validatedData.dbHost || undefined
    if (validatedData.dbPort !== undefined) updateData.dbPort = validatedData.dbPort || undefined
    if (validatedData.dbUser !== undefined) updateData.dbUser = validatedData.dbUser || undefined
    if (validatedData.dbPassword !== undefined) updateData.dbPassword = validatedData.dbPassword || undefined
    
    const store = await updateStore(params.id, updateData)
    
    return NextResponse.json({ store })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }
    
    console.error('Error updating store:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to update store' },
      { status: 500 }
    )
  }
}

