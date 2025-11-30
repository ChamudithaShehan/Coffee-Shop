import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { getMainDb } from '@/lib/db/main'
import { z } from 'zod'

const updateStoreSettingsSchema = z.object({
  heroTitle: z.string().nullable().optional(),
  heroSubtitle: z.string().nullable().optional(),
  primaryColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Primary color must be a valid hex color').optional(),
  logoUrl: z.string().url().nullable().optional(),
  heroImageUrl: z.string().url().nullable().optional(),
})

export async function PATCH(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Check seller authentication
    const session = await getSellerSession()
    if (!session || session.storeSlug !== params.storeSlug) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get tenant to verify store exists
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Parse request body
    const body = await request.json()
    const validatedData = updateStoreSettingsSchema.parse(body)

    // Get main database
    const mainDb = getMainDb()

    // Build update data
    const updateData: any = {}
    if (validatedData.heroTitle !== undefined) updateData.heroTitle = validatedData.heroTitle
    if (validatedData.heroSubtitle !== undefined) updateData.heroSubtitle = validatedData.heroSubtitle
    if (validatedData.primaryColor !== undefined) updateData.primaryColor = validatedData.primaryColor
    if (validatedData.logoUrl !== undefined) updateData.logoUrl = validatedData.logoUrl
    if (validatedData.heroImageUrl !== undefined) updateData.heroImageUrl = validatedData.heroImageUrl

    // Update store in main database
    await mainDb.store.update({
      where: { storeSlug: params.storeSlug },
      data: updateData,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating store settings:', error)
    return NextResponse.json(
      { error: 'Failed to update store settings' },
      { status: 500 }
    )
  }
}




