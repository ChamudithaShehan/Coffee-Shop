import { NextRequest, NextResponse } from 'next/server'
import { getTenantBySlug } from '@/lib/tenant'
import { getTenantDatabase } from '@/lib/tenant'
import { getSellerSession } from '@/lib/utils/seller-session'
import { z } from 'zod'

const updateProductSchema = z.object({
  name: z.string().min(1, 'Name is required').optional(),
  description: z.string().nullable().optional(),
  price: z.number().min(0, 'Price must be positive').optional(),
  comparePrice: z.number().nullable().optional(),
  sku: z.string().nullable().optional(),
  stock: z.number().int().min(0, 'Stock must be non-negative').optional(),
  categoryId: z.string().nullable().optional(),
  isActive: z.union([z.boolean(), z.number().int().min(0).max(1)]).transform(val => Boolean(val)).optional(),
  images: z.array(z.string()).optional().default([]),
  paymentMethods: z.array(z.enum(['CREDIT_CARD', 'COD'])).min(1, 'At least one payment method is required').optional(),
  shippingCost: z.number().min(0, 'Shipping cost must be non-negative').optional(),
  freeShippingThreshold: z.number().min(0, 'Free shipping threshold must be non-negative').nullable().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { storeSlug: string; productId: string } }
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

    // Fetch product
    const products = await db.$queryRaw<Array<{
      id: string
      name: string
      description: string | null
      price: { toString(): string }
      compare_price: { toString(): string } | null
      sku: string | null
      stock: number
      category_id: string | null
      is_active: boolean
      images: string
      payment_methods: string | null
      shipping_cost: { toString(): string } | null
      free_shipping_threshold: { toString(): string } | null
    }>>`
      SELECT * FROM products WHERE id = ${params.productId} LIMIT 1
    `.catch(() => [])

    if (products.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    return NextResponse.json({ product: products[0] })
  } catch (error) {
    console.error('Error fetching product:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { storeSlug: string; productId: string } }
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
    
    // Ensure images is always an array if provided
    if (body.images !== undefined && !Array.isArray(body.images)) {
      body.images = []
    }
    
    let validatedData
    try {
      validatedData = updateProductSchema.parse(body)
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        console.error('[Product Update] Validation error:', validationError.errors)
        return NextResponse.json(
          { 
            error: 'Validation error', 
            details: validationError.errors.map(err => ({
              path: Array.isArray(err.path) ? err.path.join('.') : String(err.path),
              message: err.message
            }))
          },
          { status: 400 }
        )
      }
      throw validationError
    }

    // Get tenant database
    const db = getTenantDatabase(tenant)

    // Check if product exists
    const existingProducts = await db.$queryRaw<Array<{ id: string }>>`
      SELECT id FROM products WHERE id = ${params.productId} LIMIT 1
    `.catch(() => [])

    if (existingProducts.length === 0) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    // Check if SKU is unique (if provided and changed)
    if (validatedData.sku !== undefined) {
      const skuCheck = await db.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM products WHERE sku = ${validatedData.sku} AND id != ${params.productId} LIMIT 1
      `.catch(() => [])
      
      if (skuCheck.length > 0) {
        return NextResponse.json(
          { error: 'SKU already exists' },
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
    if (validatedData.description !== undefined) {
      updateFields.push('description = ?')
      updateValues.push(validatedData.description)
    }
    if (validatedData.price !== undefined) {
      updateFields.push('price = ?')
      updateValues.push(validatedData.price)
    }
    if (validatedData.comparePrice !== undefined) {
      updateFields.push('compare_price = ?')
      updateValues.push(validatedData.comparePrice)
    }
    if (validatedData.sku !== undefined) {
      updateFields.push('sku = ?')
      updateValues.push(validatedData.sku)
    }
    if (validatedData.stock !== undefined) {
      updateFields.push('stock = ?')
      updateValues.push(validatedData.stock)
    }
    if (validatedData.categoryId !== undefined) {
      updateFields.push('category_id = ?')
      updateValues.push(validatedData.categoryId)
    }
    if (validatedData.isActive !== undefined) {
      updateFields.push('is_active = ?')
      updateValues.push(validatedData.isActive)
    }
    if (validatedData.images !== undefined) {
      updateFields.push('images = ?')
      // Ensure images is always a valid JSON array
      const imagesArray = Array.isArray(validatedData.images) ? validatedData.images : []
      updateValues.push(JSON.stringify(imagesArray))
    }
    if (validatedData.paymentMethods !== undefined) {
      updateFields.push('payment_methods = ?')
      updateValues.push(JSON.stringify(validatedData.paymentMethods))
    }
    if (validatedData.shippingCost !== undefined) {
      updateFields.push('shipping_cost = ?')
      updateValues.push(validatedData.shippingCost)
    }
    if (validatedData.freeShippingThreshold !== undefined) {
      updateFields.push('free_shipping_threshold = ?')
      updateValues.push(validatedData.freeShippingThreshold)
    }

    if (updateFields.length === 0) {
      return NextResponse.json({ error: 'No fields to update' }, { status: 400 })
    }

    updateFields.push('updated_at = NOW()')
    updateValues.push(params.productId)

    // Execute update
    await db.$executeRawUnsafe(
      `UPDATE products SET ${updateFields.join(', ')} WHERE id = ?`,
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

    console.error('Error updating product:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { storeSlug: string; productId: string } }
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

    // Delete product
    await db.$executeRaw`
      DELETE FROM products WHERE id = ${params.productId}
    `.catch(() => {
      throw new Error('Failed to delete product')
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting product:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}

