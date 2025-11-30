'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Heart } from 'lucide-react'
import { isInWishlist, addToWishlist, removeFromWishlist } from '@/lib/demo-services/client-wishlist'

interface WishlistButtonProps {
  storeSlug: string
  productId: string
  primaryColor: string
  variant?: 'default' | 'outline' | 'ghost'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  className?: string
}

export function WishlistButton({ 
  storeSlug, 
  productId, 
  primaryColor,
  variant = 'ghost',
  size = 'icon',
  className = ''
}: WishlistButtonProps) {
  const [loading, setLoading] = useState(false)
  const [isInWishlistState, setIsInWishlistState] = useState(false)
  const router = useRouter()

  // Check if product is in wishlist on mount
  useEffect(() => {
        const effectiveStoreSlug = storeSlug || 'coffee-shop'
    const inWishlist = isInWishlist(effectiveStoreSlug, productId)
    setIsInWishlistState(inWishlist)
  }, [storeSlug, productId])

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setLoading(true)

    try {
      // Use demo store slug if storeSlug is empty
      const effectiveStoreSlug = storeSlug || 'coffee-shop'
      
      if (isInWishlistState) {
        // Remove from wishlist
        const result = removeFromWishlist(effectiveStoreSlug, productId)
        if (result.success) {
          setIsInWishlistState(false)
        } else {
          throw new Error('Failed to remove from wishlist')
        }
      } else {
        // Add to wishlist
        const result = addToWishlist(effectiveStoreSlug, productId)
        if (!result.success) {
          throw new Error(result.error || 'Failed to add to wishlist')
        }
        setIsInWishlistState(true)
      }

      // Refresh the page to update wishlist count
      router.refresh()
    } catch (error: any) {
      console.error('Error toggling wishlist:', error)
      alert(error.message || 'Failed to update wishlist')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={className}
      onClick={handleToggleWishlist}
      disabled={loading}
      style={isInWishlistState ? { color: primaryColor } : {}}
    >
      <Heart 
        className={`h-5 w-5 ${isInWishlistState ? 'fill-current' : ''}`}
        style={isInWishlistState ? { color: primaryColor } : {}}
      />
    </Button>
  )
}

