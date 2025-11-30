/**
 * Generate a CUID-like ID
 * Simple implementation for generating unique IDs
 */
export function generateId(): string {
  const timestamp = Date.now().toString(36)
  const randomPart = Math.random().toString(36).substring(2, 15)
  return `${timestamp}${randomPart}`
}

