import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { z } from 'zod'
import { randomUUID } from 'crypto'

const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().nullable().optional(),
  price: z.number().min(0, 'Price must be positive'),
  comparePrice: z.number().nullable().optional(),
  sku: z.string().nullable().optional(),
  stock: z.number().int().min(0, 'Stock must be non-negative'),
  categoryId: z.string().nullable().optional(),
  isActive: z.union([z.boolean(), z.number().int().min(0).max(1)]).transform(val => Boolean(val)).default(true),
  images: z.array(z.string()).default([]),
  paymentMethods: z.array(z.enum(['CREDIT_CARD', 'COD'])).min(1, 'At least one payment method is required').default(['CREDIT_CARD', 'COD']),
  shippingCost: z.number().min(0, 'Shipping cost must be non-negative').default(0),
  freeShippingThreshold: z.number().min(0, 'Free shipping threshold must be non-negative').nullable().optional(),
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
    const validatedData = createProductSchema.parse(body)

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Check if SKU is unique (if provided)
    if (validatedData.sku) {
      const existingProducts = await db.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM products WHERE sku = ${validatedData.sku} LIMIT 1
      `.catch(() => [])
      
      if (existingProducts.length > 0) {
        return NextResponse.json(
          { error: 'SKU already exists' },
          { status: 400 }
        )
      }
    }

    // Create product
    const productId = randomUUID()
    const imagesJson = JSON.stringify(validatedData.images || [])

    const paymentMethodsJson = JSON.stringify(validatedData.paymentMethods || ['CREDIT_CARD', 'COD'])

    await db.$executeRawUnsafe(
      `INSERT INTO products (
        id, name, description, price, compare_price, sku, stock, images, category_id, is_active, payment_methods, shipping_cost, free_shipping_threshold, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      productId,
      validatedData.name,
      validatedData.description || null,
      validatedData.price,
      validatedData.comparePrice || null,
      validatedData.sku || null,
      validatedData.stock,
      imagesJson,
      validatedData.categoryId || null,
      validatedData.isActive,
      paymentMethodsJson,
      validatedData.shippingCost || 0,
      validatedData.freeShippingThreshold || null
    )

    return NextResponse.json({ success: true, productId })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    console.error('Error creating product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}

