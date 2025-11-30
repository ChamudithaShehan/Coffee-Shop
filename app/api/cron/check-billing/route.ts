import { NextRequest, NextResponse } from 'next/server'
import { checkAndDeactivateOverdueStores } from '@/lib/utils/billing'

/**
 * Cron job endpoint to check and deactivate stores with overdue payments
 * Call this endpoint periodically (e.g., daily via Vercel Cron, GitHub Actions, or external cron service)
 * 
 * Example Vercel Cron config (vercel.json):
 * {
 *   "crons": [{
 *     "path": "/api/cron/check-billing",
 *     "schedule": "0 0 * * *"
 *   }]
 * }
 */
export async function GET(request: NextRequest) {
  // Optional: Add authentication header check for security
  const authHeader = request.headers.get('authorization')
  const cronSecret = process.env.CRON_SECRET

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const result = await checkAndDeactivateOverdueStores()
    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString(),
    })
  } catch (error: any) {
    console.error('Error in billing cron job:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    )
  }
}

