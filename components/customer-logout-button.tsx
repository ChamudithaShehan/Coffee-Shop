'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { LogOut } from 'lucide-react'

export function LogoutButton({ storeSlug }: { storeSlug: string }) {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  // Helper to delete cookie
  const deleteCookie = (name: string) => {
    document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;SameSite=Lax`
  }

  const handleLogout = () => {
    setLoggingOut(true)
    
    // Delete cookie directly
    deleteCookie(`customer-token-${storeSlug}`)
    
    // Small delay for UX
    setTimeout(() => {
      const redirectPath = storeSlug ? `/${storeSlug}/account/login` : `/account/login`
      window.location.href = redirectPath
    }, 100)
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      disabled={loggingOut}
    >
      <LogOut className="h-4 w-4 mr-2" />
      {loggingOut ? 'Logging out...' : 'Logout'}
    </Button>
  )
}

