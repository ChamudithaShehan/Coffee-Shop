import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const createCategorySchema = z.object({
  name: z.string().min(1, 'Name is required'),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  description: z.string().nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: { storeSlug: string } }
) {
  try {
    // Check seller authentication
    const session = await getSellerSession()
    if (!session || session.storeSlug !== params.storeSlug) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get tenant
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Parse request body
    const body = await request.json()
    const validatedData = createCategorySchema.parse(body)

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Check if slug is unique
    const existingCategories = await db.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM categories WHERE slug = ${validatedData.slug} LIMIT 1
    `.catch(() => [])
    
    if (existingCategories.length > 0) {
      return NextResponse.json(
        { error: 'Slug already exists' },
        { status: 400 }
      )
    }

    // Create category
    const categoryId = randomUUID()

    await db.$executeRawUnsafe(
      `INSERT INTO categories (
        id, name, slug, description, image_url, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
      categoryId,
      validatedData.name,
      validatedData.slug,
      validatedData.description || null,
      validatedData.imageUrl || null
    )

    return NextResponse.json({ success: true, categoryId })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating category:', error)
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    )
  }
}




