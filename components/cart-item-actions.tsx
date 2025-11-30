'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Plus, Minus, Trash2 } from 'lucide-react'
import { updateCartItem, removeFromCart } from '@/lib/demo-services/client-cart'

interface CartItemActionsProps {
  storeSlug: string
  productId: string
  quantity: number
  stock: number
  onUpdate?: () => void
}

export function CartItemActions({ 
  storeSlug, 
  productId, 
  quantity, 
  stock,
  onUpdate 
}: CartItemActionsProps) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleUpdateQuantity = (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > stock || loading) return

    setLoading(true)

    try {
      // Use demo store slug if storeSlug is empty
      const effectiveStoreSlug = storeSlug || 'coffee-shop'
      
      // Use client-side cart service
      const result = updateCartItem(effectiveStoreSlug, productId, newQuantity)

      if (!result.success) {
        throw new Error(result.error || 'Failed to update cart')
      }

      // Refresh the page to update cart
      router.refresh()
      if (onUpdate) onUpdate()
    } catch (error: any) {
      console.error('Error updating cart:', error)
      alert(error.message || 'Failed to update cart')
    } finally {
      setLoading(false)
    }
  }

  const handleRemove = () => {
    if (loading) return

    if (!confirm('Are you sure you want to remove this item from your cart?')) {
      return
    }

    setLoading(true)

    try {
      // Use demo store slug if storeSlug is empty
      const effectiveStoreSlug = storeSlug || 'coffee-shop'

      // Use client-side cart service
      const result = removeFromCart(effectiveStoreSlug, productId)

      if (!result.success) {
        throw new Error('Failed to remove from cart')
      }

      // Refresh the page to update cart
      router.refresh()
      if (onUpdate) onUpdate()
    } catch (error: any) {
      console.error('Error removing from cart:', error)
      alert(error.message || 'Failed to remove from cart')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 border rounded-lg px-2 py-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-gray-100"
          disabled={quantity <= 1 || loading}
          onClick={() => handleUpdateQuantity(quantity - 1)}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <span className="text-sm font-semibold w-8 text-center">
          {quantity}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-gray-100"
          disabled={quantity >= stock || loading}
          onClick={() => handleUpdateQuantity(quantity + 1)}
        >
          <Plus className="h-3 w-3" />
        </Button>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
        onClick={handleRemove}
        disabled={loading}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}

