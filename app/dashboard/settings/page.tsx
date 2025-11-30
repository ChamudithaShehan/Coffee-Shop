'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Moon, Sun } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

export default function SettingsPage() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const savedTheme = localStorage.getItem('dashboard-theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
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
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-gray-600 mt-1 dark:text-gray-400">Manage your dashboard preferences</p>
      </div>

      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Customize the look and feel of your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium mb-1">Theme</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Switch between light and dark mode
              </p>
            </div>
            <Button
              onClick={toggleTheme}
              variant="outline"
              className={cn(
                'focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                isDark
                  ? 'bg-white text-black hover:bg-gray-100 border-white'
                  : 'bg-black text-white hover:bg-gray-800 border-black'
              )}
            >
              {isDark ? (
                <>
                  <Sun className="h-4 w-4 mr-2" />
                  Light Mode
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 mr-2" />
                  Dark Mode
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

