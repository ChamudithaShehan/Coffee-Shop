'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Package,
  ShoppingCart,
  Users,
  Settings,
  Home,
  Moon,
  Sun,
  LogOut,
  Folder,
  MessageSquare,
  CreditCard
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const navigation = [
  { name: 'Overview', href: 'overview', icon: Home },
  { name: 'Orders', href: 'orders', icon: ShoppingCart },
  { name: 'Products', href: 'products', icon: Package },
  { name: 'Categories', href: 'categories', icon: Folder },
  { name: 'Customers', href: 'customers', icon: Users },
  { name: 'Reviews', href: 'reviews', icon: MessageSquare },
  { name: 'Billing', href: 'billing', icon: CreditCard },
  { name: 'Settings', href: 'settings', icon: Settings },
]

export default function SellerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [isDark, setIsDark] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  
  // Extract storeSlug from pathname
  const storeSlug = pathname?.split('/')[2] || ''

  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('dashboard-theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
      document.documentElement.classList.add('dark')
    } else {
      setIsDark(false)
      document.documentElement.classList.remove('dark')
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

  return (
    <div className={cn(
      "min-h-screen flex transition-colors",
      isDark ? "bg-black text-white" : "bg-white text-black"
    )}>
      {/* Sidebar */}
      <aside className={cn(
        "w-64 border-r min-h-screen sticky top-0 transition-colors",
        isDark ? "bg-black border-gray-800" : "bg-white border-gray-200"
      )}>
        <div className="flex flex-col h-full">
          {/* Logo - Aligned with top bar */}
          <div className={cn("h-16 border-b flex items-center px-6", isDark ? "border-gray-800" : "border-gray-200")}>
            <Link href={`/seller/${storeSlug}/overview`} className="flex items-center space-x-2">
              <Package className={cn("h-6 w-6", isDark ? "text-white" : "text-black")} />
              <span className={cn("text-xl font-bold", isDark ? "text-white" : "text-black")}>
                Seller Dashboard
              </span>
            </Link>
          </div>

          {/* Store Name */}
          <div className={cn("px-6 py-3 border-b", isDark ? "border-gray-800" : "border-gray-200")}>
            <p className={cn("text-sm font-medium", isDark ? "text-gray-300" : "text-gray-700")}>
              Store: {storeSlug}
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4">
            <div className="space-y-2">
              {navigation.map((item) => {
                const Icon = item.icon
                const href = `/seller/${storeSlug}/${item.href}`
                const isActive = pathname === href || 
                  (item.href !== 'overview' && pathname?.startsWith(href))
                return (
                  <Link key={item.name} href={href}>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-start flex items-center space-x-3 my-1',
                        'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                        isDark 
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
          <div className={cn("p-4 border-t", isDark ? "border-gray-800" : "border-gray-200")}>
            <Link href={`/${storeSlug}`} target="_blank" className="block">
              <Button 
                variant="ghost" 
                className={cn(
                  'w-full justify-start flex items-center space-x-3 my-1',
                  'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                  isDark
                    ? 'text-gray-300 hover:text-white hover:bg-gray-900'
                    : 'text-gray-700 hover:text-black hover:bg-gray-100'
                )}
              >
                <Home className="h-5 w-5" />
                <span className="font-medium">View Store</span>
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
          isDark ? "bg-black border-gray-800" : "bg-white border-gray-200"
        )}>
          <div></div>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className={cn(
                'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                isDark
                  ? 'text-white hover:bg-gray-900'
                  : 'text-black hover:bg-gray-100'
              )}
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={async () => {
                setLoggingOut(true)
                try {
                  await fetch('/api/seller/logout', { method: 'POST' })
                  router.push('/seller/login')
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
                isDark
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
          isDark ? "bg-black" : "bg-white"
        )}>
          {children}
        </main>
      </div>
    </div>
  )
}

