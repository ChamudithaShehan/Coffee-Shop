'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingBag, Lock, Mail } from 'lucide-react'
import Link from 'next/link'

interface LoginFormProps {
  storeSlug: string
  primaryColor: string
}

// Demo customers data (static)
const DEMO_CUSTOMERS = [
  { id: 'cust-1', name: 'John Smith', email: 'john.smith@example.com' },
  { id: 'cust-2', name: 'Sarah Johnson', email: 'sarah.j@example.com' },
  { id: 'cust-3', name: 'Michael Brown', email: 'm.brown@example.com' },
  { id: 'cust-4', name: 'Emily Davis', email: 'emily.davis@example.com' },
  { id: 'cust-5', name: 'David Wilson', email: 'd.wilson@example.com' },
]

// Helper to set cookie
function setCookie(name: string, value: string, days: number = 7) {
  const expires = new Date()
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000)
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`
}

export function LoginForm({ storeSlug, primaryColor }: LoginFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Demo mode: Always succeed, find customer by email or use first one
    const customer = DEMO_CUSTOMERS.find(c => c.email.toLowerCase() === formData.email.toLowerCase()) || DEMO_CUSTOMERS[0]
    
    // Create token
    const token = `demo-customer-${customer.id}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    // Set cookie directly
    setCookie(`customer-token-${storeSlug}`, token, 7)
    
    // Small delay for UX, then redirect
    setTimeout(() => {
      const redirectPath = storeSlug ? `/${storeSlug}/account/orders` : `/account/orders`
      window.location.href = redirectPath
    }, 300)
  }

  return (
    <Card className="w-full max-w-md dark:bg-black dark:border-gray-800">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: primaryColor }}>
            <ShoppingBag className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold dark:text-white">Customer Login</CardTitle>
        <CardDescription className="dark:text-gray-400">
          Sign in to view your orders
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-300 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="email" className="dark:text-gray-300">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="pl-10 dark:bg-black dark:border-gray-800 dark:text-white"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="dark:text-gray-300">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="pl-10 dark:bg-black dark:border-gray-800 dark:text-white"
                required
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={loading}
            style={{ backgroundColor: primaryColor, color: 'white' }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </Button>
        </form>

        <div className="mt-4 space-y-2">
          <div className="text-center">
            <Link 
              href={storeSlug ? `/${storeSlug}/account/forgot-password` : `/account/forgot-password`}
              className="text-sm font-medium hover:underline block py-2 transition-colors"
              style={{ color: primaryColor }}
            >
              Forgot Password?
            </Link>
          </div>

          <div className="text-center text-sm text-gray-600 dark:text-gray-400">
            Don&apos;t have an account?{' '}
            <Link 
              href={storeSlug ? `/${storeSlug}/account/register` : `/account/register`}
              className="font-medium hover:underline"
              style={{ color: primaryColor }}
            >
              Register here
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

