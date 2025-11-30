'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Badge } from '@/components/ui/badge'
import { Check, ZoomIn } from 'lucide-react'

interface ProductImageGalleryProps {
  images: string[]
  productName: string
  hasDiscount: boolean
  discountPercent: number
  stock: number
  primaryColor?: string
}

export function ProductImageGallery({
  images,
  productName,
  hasDiscount,
  discountPercent,
  stock,
  primaryColor = '#3b82f6',
}: ProductImageGalleryProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 })

  const selectedImage = images[selectedImageIndex] || images[0]

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    setZoomPosition({ x, y })
  }

  const handleMouseEnter = () => {
    setIsZoomed(true)
  }

  const handleMouseLeave = () => {
    setIsZoomed(false)
  }

  return (
    <div className="space-y-4">
      {/* Main Image with Zoom */}
      <div
        className="relative aspect-square bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl overflow-hidden shadow-xl cursor-zoom-in group"
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {selectedImage ? (
          <>
            <div className="relative w-full h-full overflow-hidden" style={{ position: 'relative' }}>
              <Image
                src={selectedImage}
                alt={productName}
                fill
                className="object-cover transition-transform duration-200 ease-out"
                style={{
                  transform: isZoomed 
                    ? `scale(2) translate(${(50 - zoomPosition.x) * 0.5}%, ${(50 - zoomPosition.y) * 0.5}%)`
                    : 'scale(1)',
                }}
                priority
                unoptimized
              />
            </div>
            {/* Zoom Indicator */}
            <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 text-white px-3 py-2 rounded-full flex items-center gap-2 text-sm pointer-events-none">
              <ZoomIn className="h-4 w-4" />
              <span>Hover to zoom</span>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-9xl">
            🎁
          </div>
        )}
        {hasDiscount && (
          <Badge 
            className="absolute top-4 left-4 bg-red-500 text-white border-0 shadow-lg text-lg px-4 py-2 z-10"
          >
            -{discountPercent}% OFF
          </Badge>
        )}
        {stock > 0 ? (
          <Badge 
            className="absolute top-4 right-4 bg-green-500 text-white border-0 shadow-lg z-10"
          >
            <Check className="h-3 w-3 mr-1" />
            In Stock
          </Badge>
        ) : (
          <Badge 
            className="absolute top-4 right-4 bg-red-500 text-white border-0 shadow-lg z-10"
          >
            Out of Stock
          </Badge>
        )}
      </div>
      
      {/* Thumbnail Gallery */}
      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-4">
          {images.map((image: string, index: number) => (
            <button
              key={index}
              onClick={() => setSelectedImageIndex(index)}
              className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                selectedImageIndex === index
                  ? 'border-blue-500 ring-2 ring-blue-200'
                  : 'border-gray-200 hover:border-gray-400'
              }`}
              style={{ position: 'relative' }}
            >
              <Image
                src={image}
                alt={`${productName} ${index + 1}`}
                fill
                className="object-cover"
                unoptimized
              />
              {selectedImageIndex === index && (
                <div className="absolute inset-0 bg-blue-500/20 border-2 border-blue-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

