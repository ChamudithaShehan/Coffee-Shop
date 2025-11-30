/**
 * Client-Side Session Management for Demo
 * Uses localStorage to manage session IDs
 */

/**
 * Get or create a session ID for a given store and session type
 */
export function getOrCreateSession(storeSlug: string, sessionType: 'cart' | 'wishlist' | 'customer'): string {
  if (typeof window === 'undefined') {
    // Server-side: return empty string
    return ''
  }

  const key = `${sessionType}_session_${storeSlug}`
  let sessionId = localStorage.getItem(key)

  if (!sessionId) {
    // Generate a new session ID
    sessionId = `demo-${sessionType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    localStorage.setItem(key, sessionId)
  }

  return sessionId
}

/**
 * Get session ID without creating one
 */
export function getSession(storeSlug: string, sessionType: 'cart' | 'wishlist' | 'customer'): string | null {
  if (typeof window === 'undefined') {
    return null
  }

  const key = `${sessionType}_session_${storeSlug}`
  return localStorage.getItem(key)
}

/**
 * Clear a session
 */
export function clearSession(storeSlug: string, sessionType: 'cart' | 'wishlist' | 'customer'): void {
  if (typeof window === 'undefined') {
    return
  }

  const key = `${sessionType}_session_${storeSlug}`
  localStorage.removeItem(key)
}

/**
 * Set a session ID
 */
export function setSession(storeSlug: string, sessionType: 'cart' | 'wishlist' | 'customer', sessionId: string): void {
  if (typeof window === 'undefined') {
    return
  }

  const key = `${sessionType}_session_${storeSlug}`
  localStorage.setItem(key, sessionId)
}

