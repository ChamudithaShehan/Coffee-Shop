'use client'

import { useEffect } from 'react'

/**
 * Suppresses console errors from browser extensions
 * These errors are harmless and not from our application code
 */
export function SuppressConsoleErrors() {
  useEffect(() => {
    // Store original console methods
    const originalError = console.error
    const originalWarn = console.warn

    // List of error patterns to suppress (from browser extensions)
    const suppressedPatterns = [
      'sentry-internal.temp-mail.io',
      'temp-mail.io',
      'runtime.lastError',
      'message port closed',
      'Content Script Bridge',
      'content-script.js',
      'content.js',
      'ERR_NAME_NOT_RESOLVED',
      'ERR_FAILED',
      'CORS policy',
      'Access to fetch',
      'The message port closed',
      'Unchecked runtime.lastError',
    ]

    // Helper function to check if message should be suppressed
    const shouldSuppress = (message: string): boolean => {
      return suppressedPatterns.some(pattern =>
        message.toLowerCase().includes(pattern.toLowerCase())
      )
    }

    // Override console.error
    console.error = (...args: any[]) => {
      const message = args.map(arg => 
        typeof arg === 'string' ? arg : 
        arg?.message || arg?.toString() || JSON.stringify(arg)
      ).join(' ')
      
      if (!shouldSuppress(message)) {
        originalError.apply(console, args)
      }
    }

    // Override console.warn
    console.warn = (...args: any[]) => {
      const message = args.map(arg => 
        typeof arg === 'string' ? arg : 
        arg?.message || arg?.toString() || JSON.stringify(arg)
      ).join(' ')
      
      if (!shouldSuppress(message)) {
        originalWarn.apply(console, args)
      }
    }

    // Suppress unhandled promise rejections from extensions
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const message = event.reason?.message || event.reason?.toString() || String(event.reason)
      if (shouldSuppress(message)) {
        event.preventDefault()
      }
    }

    // Suppress uncaught errors from extensions
    const handleError = (event: ErrorEvent) => {
      const message = event.message || event.error?.message || String(event.error)
      if (shouldSuppress(message)) {
        event.preventDefault()
      }
    }

    window.addEventListener('unhandledrejection', handleUnhandledRejection)
    window.addEventListener('error', handleError)

    // Cleanup on unmount
    return () => {
      console.error = originalError
      console.warn = originalWarn
      window.removeEventListener('unhandledrejection', handleUnhandledRejection)
      window.removeEventListener('error', handleError)
    }
  }, [])

  return null
}

