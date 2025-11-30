'use client'

import React, { useEffect } from 'react'

interface StoreThemeResetProps {
  children: React.ReactNode
}

/**
 * Ensures the public store always uses its own light theme
 * and does not inherit the dashboard's global dark mode.
 */
export function StoreThemeReset({ children }: StoreThemeResetProps) {
  useEffect(() => {
    // Remove any global dark mode class that the dashboard layout may have set
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('dark')
    }
  }, [])

  return <>{children}</>
}


