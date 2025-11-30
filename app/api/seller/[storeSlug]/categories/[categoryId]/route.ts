import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { z } from 'zod'

const updateCategorySchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  slug: z.string().min(1, 'Slug is required').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens').optional(),
  description: z.string().nullable().optional(),
  imageUrl: z.string().url().nullable().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { storeSlug: string; categoryId: string } }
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

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Fetch category
    const categories = await db.$queryRaw<Array<{
      id: string
      name: string
      slug: string
      description: string | null
      image_url: string | null
    }>>`
      SELECT * FROM categories WHERE id = ${params.categoryId} LIMIT 1
    `.catch(() => [])

    if (categories.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    return NextResponse.json({ category: categories[0] })
  } catch (error) {
    console.error('Error fetching category:', error)
    return NextResponse.json(
      { error: 'Failed to fetch category' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { storeSlug: string; categoryId: string } }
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
    const validatedData = updateCategorySchema.parse(body)

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Check if category exists
    const existingCategories = await db.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM categories WHERE id = ${params.categoryId} LIMIT 1
    `.catch(() => [])

    if (existingCategories.length === 0) {
      return NextResponse.json({ error: 'Category not found' }, { status: 404 })
    }

    // Check if slug is unique (if provided and changed)
    if (validatedData.slug !== undefined) {
      const slugCheck = await db.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM categories WHERE slug = ${validatedData.slug} AND id != ${params.categoryId} LIMIT 1
      `.catch(() => [])
      
      if (slugCheck.length > 0) {
        return NextResponse.json(
          { error: 'Slug already exists' },
          { status: 400 }
        )
      }
    }

    // Build update query dynamically
    const updateFields: string[] = []
    const updateValues: any[] = []

    if (validatedData.name !== undefined) {
      updateFields.push('name = ?')
      updateValues.push(validatedData.name)
    }
    if (validatedData.slug !== undefined) {
      updateFields.push('slug = ?')
      updateValues.push(validatedData.slug)
    }
    if (validatedData.description !== undefined) {
      updateFields.push('description = ?')
      updateValues.push(validatedData.description)
    }
    if (validatedData.imageUrl !== undefined) {
      updateFields.push('image_url = ?')
      updateValues.push(validatedData.imageUrl)
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updateFields.push('updated_at = NOW()')
    updateValues.push(params.categoryId)

    // Execute update
    await db.$executeRawUnsafe(
      `UPDATE categories SET ${updateFields.join(', ')} WHERE id = ?`,
      ...updateValues
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error updating category:', error)
    return NextResponse.json(
      { error: 'Failed to update category' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { storeSlug: string; categoryId: string } }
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

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Check if category has products
    const productCount = await db.$queryRaw<[{ count: bigint }]>`
      SELECT COUNT(*) as count FROM products WHERE category_id = ${params.categoryId}
    `.then(r => Number(r[0]?.count || 0)).catch(() => 0)

    if (productCount > 0) {
      return NextResponse.json(
        { error: `Cannot delete category with ${productCount} product(s). Please remove or reassign products first.` },
        { status: 400 }
      )
    }

    // Delete category
    await db.$executeRaw`
      DELETE FROM categories WHERE id = ${params.categoryId}
    `.catch(() => {
      throw new Error('Failed to delete category')
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting category:', error)
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    )
  }
}




