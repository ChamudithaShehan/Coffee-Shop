'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { ShoppingCart } from 'lucide-react'
import { addToCart } from '@/lib/demo-services/client-cart'

interface AddToCartButtonProps {
  storeSlug: string
  productId: string
  stock: number
  primaryColor: string
  disabled?: boolean
}

export function AddToCartButton({ 
  storeSlug, 
  productId, 
  stock, 
  primaryColor,
  disabled = false 
}: AddToCartButtonProps) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()

  const handleAddToCart = () => {
    if (stock === 0 || disabled) return

    setLoading(true)
    setMessage(null)

    try {
      // Use demo store slug if storeSlug is empty or undefined
      const effectiveStoreSlug = (storeSlug && storeSlug.trim() !== '') ? storeSlug : 'coffee-shop'
      
      // Use client-side cart service
      const result = addToCart(effectiveStoreSlug, productId, 1)

      if (!result.success) {
        throw new Error(result.error || 'Failed to add to cart')
      }

      setMessage('Added to cart!')
      
      // Refresh the page to update cart count
      router.refresh()

      // Clear message after 2 seconds
      setTimeout(() => {
        setMessage(null)
      }, 2000)
    } catch (error: any) {
      console.error('Error adding to cart:', error)
      setMessage(error.message || 'Failed to add to cart')
      
      setTimeout(() => {
        setMessage(null)
      }, 3000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-2">
      <Button
        size="lg"
        className="flex-1 text-lg px-8 py-6 rounded-full shadow-lg hover:scale-105 transition-transform disabled:opacity-50"
        style={{ backgroundColor: primaryColor, color: 'white' }}
        disabled={stock === 0 || disabled || loading}
        onClick={handleAddToCart}
      >
        <ShoppingCart className="h-5 w-5 mr-2" />
        {loading ? 'Adding...' : stock > 0 ? 'Add to Cart' : 'Out of Stock'}
      </Button>
      {message && (
        <p className={`text-sm text-center ${message.includes('Failed') ? 'text-red-500' : 'text-green-600'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

