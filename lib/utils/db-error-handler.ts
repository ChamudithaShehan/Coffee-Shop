/**
 * Check if error is a missing table error
 */
export function isMissingTableError(error: any): boolean {
  return (
    error?.code === 'P2010' &&
    error?.meta?.code === '1146' &&
    error?.meta?.message?.includes("doesn't exist")
  )
}

/**
 * Check if error is a connection pool exhaustion error
 */
export function isConnectionPoolError(error: any): boolean {
  return (
    error?.code === 'P1001' ||
    (error?.code === 'P2010' && error?.meta?.code === '1040') ||
    error?.message?.includes('Too many connections')
  )
}

/**
 * Handle database errors gracefully
 */
export function handleDbError(error: any, context: string): { error: string; shouldRetry: boolean } {
  if (isMissingTableError(error)) {
    console.warn(`${context}: Table does not exist - ${error.meta.message}`)
    return {
      error: 'Database schema not initialized. Please contact support.',
      shouldRetry: false,
    }
  }

  if (isConnectionPoolError(error)) {
    console.error(`${context}: Connection pool exhausted`)
    return {
      error: 'Database is temporarily unavailable. Please try again in a moment.',
      shouldRetry: true,
    }
  }

  // Generic Prisma error
  if (error?.code?.startsWith('P')) {
    console.error(`${context}: Prisma error - ${error.message}`)
    return {
      error: 'Database error occurred. Please try again.',
      shouldRetry: false,
    }
  }

  // Unknown error
  console.error(`${context}: Unknown error -`, error)
  return {
    error: 'An unexpected error occurred. Please try again.',
    shouldRetry: false,
  }
}

