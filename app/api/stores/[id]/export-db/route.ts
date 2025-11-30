import { NextRequest, NextResponse } from 'next/server'
import { getStoreById } from '@/lib/services/store-service'
import { exportDatabase } from '@/lib/utils/db-export'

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

    // Export database using mysql2 (more secure and handles special characters)
    const sqlContent = await exportDatabase(store.dbName)
    const filename = `${store.storeSlug}_backup_${new Date().toISOString().split('T')[0]}.sql`

    // Return as downloadable file
    return new NextResponse(sqlContent, {
      headers: {
        'Content-Type': 'application/sql',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('Error exporting database:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to export database' },
      { status: 500 }
    )
  }
}

