import { NextRequest, NextResponse } from 'next/server'
import { getSellerSession } from '@/lib/utils/seller-session'
import { getTenantBySlug } from '@/lib/tenant'

/**
 * Upload image to ImgBB (free cloud image hosting)
 * 
 * To get a free ImgBB API key:
 * 1. Go to https://api.imgbb.com/
 * 2. Sign up for a free account
 * 3. Get your API key from the dashboard
 * 4. Add IMGBB_API_KEY to your .env file
 */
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

    // Get tenant to verify store exists
    const tenant = await getTenantBySlug(params.storeSlug)
    if (!tenant) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    // Check if ImgBB API key is configured
    const imgbbApiKey = process.env.IMGBB_API_KEY
    if (!imgbbApiKey) {
      return NextResponse.json(
        { 
          error: 'Image upload service not configured. Please add IMGBB_API_KEY to your environment variables.',
          setupUrl: 'https://api.imgbb.com/'
        },
        { status: 500 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only images are allowed (JPEG, PNG, GIF, WebP, SVG)' },
        { status: 400 }
      )
    }

    // Validate file size (max 32MB for ImgBB free tier)
    const maxSize = 32 * 1024 * 1024 // 32MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File size too large. Maximum size is 32MB' },
        { status: 400 }
      )
    }

    // Convert file to base64
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const base64Image = buffer.toString('base64')

    // Upload to ImgBB
    // ImgBB API expects form data with 'key' and 'image' (base64 string)
    const imgbbFormData = new URLSearchParams()
    imgbbFormData.append('key', imgbbApiKey)
    imgbbFormData.append('image', base64Image)

    const imgbbResponse = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: imgbbFormData.toString(),
    })

    const imgbbData = await imgbbResponse.json()

    if (!imgbbResponse.ok || !imgbbData.success) {
      console.error('ImgBB API error:', imgbbData)
      return NextResponse.json(
        { error: imgbbData.error?.message || 'Failed to upload image to cloud storage' },
        { status: 500 }
      )
    }

    // Return the image URL from ImgBB
    return NextResponse.json({ 
      success: true, 
      url: imgbbData.data.url,
      thumbnailUrl: imgbbData.data.thumb?.url || imgbbData.data.url,
      deleteUrl: imgbbData.data.delete_url,
      fileName: imgbbData.data.image?.filename || 'uploaded-image'
    })
  } catch (error) {
    console.error('Error uploading file:', error)
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    )
  }
}

