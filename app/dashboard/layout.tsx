'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Store,
  Home, 
  BarChart3,
  ShoppingBag,
  Moon,
  Sun,
  LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const navigation = [
  { name: 'Overview', href: '/dashboard', icon: BarChart3 },
  { name: 'Stores', href: '/dashboard/stores', icon: Store },
]

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  
  // Initialize theme - default to dark for SSR to match initial client render
  const [isDark, setIsDark] = useState(true)
  const [mounted, setMounted] = useState(false)
  
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    // Only apply theme after component has mounted to avoid hydration mismatch
    setMounted(true)
    const savedTheme = localStorage.getItem('dashboard-theme')
    const shouldBeDark = savedTheme === 'dark' || savedTheme === null // Default to dark
    
    if (shouldBeDark) {
      document.documentElement.classList.add('dark')
      setIsDark(true)
    } else {
      document.documentElement.classList.remove('dark')
      setIsDark(false)
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    if (newTheme) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('dashboard-theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('dashboard-theme', 'light')
    }
  }

  // Use consistent classes for SSR (default to dark)
  // Theme will be applied after mount via useEffect
  const effectiveIsDark = mounted ? isDark : true

  return (
    <div className={cn(
      "min-h-screen flex transition-colors",
      effectiveIsDark ? "bg-black text-white" : "bg-white text-black"
    )}>
      {/* Sidebar */}
      <aside className={cn(
        "w-64 border-r min-h-screen sticky top-0 transition-colors",
        effectiveIsDark ? "bg-black border-gray-800" : "bg-white border-gray-200"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo - Aligned with top bar */}
          <div className={cn("h-16 border-b flex items-center px-6", effectiveIsDark ? "border-gray-800" : "border-gray-200")}>
            <Link href="/dashboard" className="flex items-center space-x-2">
              <ShoppingBag className={cn("h-6 w-6", effectiveIsDark ? "text-white" : "text-black")} />
              <span className={cn("text-xl font-bold", effectiveIsDark ? "text-white" : "text-black")}>
                SaaS Dashboard
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href || 
                  (item.href !== '/dashboard' && pathname?.startsWith(item.href))
                return (
                  <Link key={item.name} href={item.href}>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start flex items-center space-x-3 my-1',
                        'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                        effectiveIsDark 
                          ? isActive
                            ? 'bg-white text-black hover:bg-gray-100'
                            : 'text-gray-300 hover:text-white hover:bg-gray-900'
                          : isActive
                            ? 'bg-black text-white hover:bg-gray-800'
                            : 'text-gray-700 hover:text-black hover:bg-gray-100'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.name}</span>
                    </Button>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Footer */}
          <div className={cn("p-4 border-t", effectiveIsDark ? "border-gray-800" : "border-gray-200")}>
            <Link href="/" className="block">
              <Button 
                variant="ghost" 
                className={cn(
                  'w-full justify-start flex items-center space-x-3 my-1',
                  'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                  effectiveIsDark
                    ? 'text-gray-300 hover:text-white hover:bg-gray-900'
                    : 'text-gray-700 hover:text-black hover:bg-gray-100'
                )}
              >
                <Home className="h-5 w-5" />
                <span className="font-medium">Back to Home</span>
              </Button>
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className={cn(
          "border-b h-16 flex items-center justify-between px-6 transition-colors",
          effectiveIsDark ? "bg-black border-gray-800" : "bg-white border-gray-200"
        )}>
          <div></div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className={cn(
                'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                effectiveIsDark
                  ? 'text-white hover:bg-gray-900'
                  : 'text-black hover:bg-gray-100'
              )}
            >
              {effectiveIsDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                setLoggingOut(true)
                try {
                  await fetch('/api/auth/logout', { method: 'POST' })
                  router.push('/login')
                  router.refresh()
                } catch (error) {
                  console.error('Logout error:', error)
                } finally {
                  setLoggingOut(false)
                }
              }}
              disabled={loggingOut}
              className={cn(
                'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                effectiveIsDark
                  ? 'text-white hover:bg-gray-900'
                  : 'text-black hover:bg-gray-100'
              )}
            >
              <LogOut className="h-4 w-4 mr-2" />
              {loggingOut ? 'Logging out...' : 'Logout'}
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className={cn(
          "flex-1 p-6 transition-colors",
          effectiveIsDark ? "bg-black" : "bg-white"
        )}>
          {children}
        </main>
      </div>
    </div>
  )
}
