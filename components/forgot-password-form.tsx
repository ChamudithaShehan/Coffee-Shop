'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface ForgotPasswordFormProps {
  storeSlug: string
  primaryColor: string
}

export function ForgotPasswordForm({ storeSlug, primaryColor }: ForgotPasswordFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [email, setEmail] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setSuccess(false)

    try {
      const response = await fetch(`/api/${storeSlug}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }

      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <Card className="w-full max-w-md dark:bg-black dark:border-gray-800">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-4">
            <div className="p-3 rounded-full bg-green-100 dark:bg-green-900">
              <Mail className="h-8 w-8 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold dark:text-white">Check Your Email</CardTitle>
          <CardDescription className="dark:text-gray-400">
            We&apos;ve sent a 6-digit OTP code to {email}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 px-4 py-3 rounded text-sm">
            Please check your inbox and enter the OTP code on the next page to reset your password.
          </div>
          <Button
            onClick={() => router.push(`/account/reset-password?email=${encodeURIComponent(email)}`)}
            className="w-full"
            style={{ backgroundColor: primaryColor, color: 'white' }}
          >
            Enter OTP Code
          </Button>
          <div className="text-center">
            <Link 
              href={`/account/login`}
              className="text-sm font-medium hover:underline flex items-center justify-center gap-1"
              style={{ color: primaryColor }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md dark:bg-black dark:border-gray-800">
      <CardHeader className="space-y-1 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full" style={{ backgroundColor: primaryColor }}>
            <Mail className="h-8 w-8 text-white" />
          </div>
        </div>
        <CardTitle className="text-2xl font-bold dark:text-white">Forgot Password</CardTitle>
        <CardDescription className="dark:text-gray-400">
          Enter your email to receive an OTP code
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
            {loading ? 'Sending OTP...' : 'Send OTP Code'}
          </Button>

          <div className="text-center">
            <Link 
              href={`/account/login`}
              className="text-sm font-medium hover:underline flex items-center justify-center gap-1"
              style={{ color: primaryColor }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

