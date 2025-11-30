'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { X, Filter, DollarSign, Package, Tag } from 'lucide-react'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'

interface SidebarFiltersProps {
  categories: any[]
  primaryColor: string
  isOpen?: boolean
  onClose?: () => void
}

export function SidebarFilters({ categories, primaryColor, isOpen: externalIsOpen, onClose }: SidebarFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [internalIsOpen, setInternalIsOpen] = useState(false)
  
  // Use external state if provided, otherwise use internal state
  const isOpen = externalIsOpen !== undefined ? externalIsOpen : internalIsOpen
  const setIsOpen = onClose ? onClose : setInternalIsOpen
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '')
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true')
  const [onSale, setOnSale] = useState(searchParams.get('onSale') === 'true')
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '')

  const updateFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (minPrice) {
      params.set('minPrice', minPrice)
    } else {
      params.delete('minPrice')
    }
    
    if (maxPrice) {
      params.set('maxPrice', maxPrice)
    } else {
      params.delete('maxPrice')
    }
    
    if (inStock) {
      params.set('inStock', 'true')
    } else {
      params.delete('inStock')
    }
    
    if (onSale) {
      params.set('onSale', 'true')
    } else {
      params.delete('onSale')
    }
    
    params.delete('page') // Reset to page 1
    
    const queryString = params.toString()
    router.push(`?${queryString}`)
  }

  const clearAllFilters = () => {
    setMinPrice('')
    setMaxPrice('')
    setInStock(false)
    setOnSale(false)
    setSelectedCategory('')
    
    const params = new URLSearchParams()
    const search = searchParams.get('search')
    const sort = searchParams.get('sort')
    
    if (search) params.set('search', search)
    if (sort && sort !== 'newest') params.set('sort', sort)
    
    router.push(`?${params.toString()}`)
  }

  const hasActiveFilters = minPrice || maxPrice || inStock || onSale || selectedCategory

  // Sync state with URL parameters when they change
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || ''
    if (categoryFromUrl !== selectedCategory) {
      setSelectedCategory(categoryFromUrl)
    }
    const minPriceFromUrl = searchParams.get('minPrice') || ''
    if (minPriceFromUrl !== minPrice) {
      setMinPrice(minPriceFromUrl)
    }
    const maxPriceFromUrl = searchParams.get('maxPrice') || ''
    if (maxPriceFromUrl !== maxPrice) {
      setMaxPrice(maxPriceFromUrl)
    }
    const inStockFromUrl = searchParams.get('inStock') === 'true'
    if (inStockFromUrl !== inStock) {
      setInStock(inStockFromUrl)
    }
    const onSaleFromUrl = searchParams.get('onSale') === 'true'
    if (onSaleFromUrl !== onSale) {
      setOnSale(onSaleFromUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  useEffect(() => {
    updateFilters()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inStock, onSale])

  const handleClose = () => {
    if (onClose) {
      onClose()
    } else {
      setInternalIsOpen(false)
    }
  }

  return (
    <>
      {/* Sidebar Overlay (Mobile and Desktop when opened via button) */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={handleClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 h-full
          left-0 z-50
          w-80 lg:w-64
          bg-white border-r border-gray-200
          transform transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          overflow-y-auto
          p-4 sm:p-6
          shadow-xl
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6 lg:hidden sticky top-0 bg-white z-10 pb-4 border-b border-gray-200 -mx-4 sm:-mx-6 px-4 sm:px-6">
          <h2 className="text-xl font-bold text-gray-900">Filters</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="hover:bg-gray-100"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="space-y-6">
          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="outline"
              onClick={clearAllFilters}
              className="w-full text-red-500 hover:text-red-700 hover:bg-red-50"
            >
              <X className="h-4 w-4 mr-2" />
              Clear All Filters
            </Button>
          )}

          {/* Categories */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="h-5 w-5" style={{ color: primaryColor }} />
              Categories
            </h3>
            <div className="space-y-2">
              <label className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-colors ${
                selectedCategory === '' 
                  ? 'bg-gray-100 border-2' 
                  : 'hover:bg-gray-50 border-2 border-transparent'
              }`}
              style={selectedCategory === '' ? { borderColor: primaryColor } : {}}
              >
                <input
                  type="radio"
                  name="category"
                  value=""
                  checked={selectedCategory === ''}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value)
                    const params = new URLSearchParams(searchParams.toString())
                    params.delete('category')
                    params.delete('page')
                    router.push(`?${params.toString()}`)
                  }}
                  className="w-4 h-4"
                  style={{ accentColor: primaryColor }}
                />
                <span className={`text-sm ${selectedCategory === '' ? 'font-semibold' : 'text-gray-700'}`}
                      style={selectedCategory === '' ? { color: primaryColor } : {}}
                >
                  All Categories
                </span>
              </label>
              {categories.map((category) => (
                <label 
                  key={category.id} 
                  className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-colors ${
                    selectedCategory === category.slug 
                      ? 'bg-gray-100 border-2' 
                      : 'hover:bg-gray-50 border-2 border-transparent'
                  }`}
                  style={selectedCategory === category.slug ? { borderColor: primaryColor } : {}}
                >
                  <input
                    type="radio"
                    name="category"
                    value={category.slug}
                    checked={selectedCategory === category.slug}
                    onChange={(e) => {
                      setSelectedCategory(e.target.value)
                      const params = new URLSearchParams(searchParams.toString())
                      params.set('category', e.target.value)
                      params.delete('page')
                      router.push(`?${params.toString()}`)
                    }}
                    className="w-4 h-4"
                    style={{ accentColor: primaryColor }}
                  />
                  <span className={`text-sm ${selectedCategory === category.slug ? 'font-semibold' : 'text-gray-700'}`}
                        style={selectedCategory === category.slug ? { color: primaryColor } : {}}
                  >
                    {category.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5" style={{ color: primaryColor }} />
              Price Range
            </h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Price ($)
                </label>
                <input
                  type="number"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  onBlur={updateFilters}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Price ($)
                </label>
                <input
                  type="number"
                  placeholder="No limit"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  onBlur={updateFilters}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50"
                  style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>

          {/* Quick Filters */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Tag className="h-5 w-5" style={{ color: primaryColor }} />
              Quick Filters
            </h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300"
                  style={{ accentColor: primaryColor }}
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">In Stock Only</span>
                  <p className="text-xs text-gray-500">Show only available products</p>
                </div>
              </label>
              <label className="flex items-center gap-3 cursor-pointer p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors">
                <input
                  type="checkbox"
                  checked={onSale}
                  onChange={(e) => setOnSale(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300"
                  style={{ accentColor: primaryColor }}
                />
                <div>
                  <span className="text-sm font-medium text-gray-900">On Sale</span>
                  <p className="text-xs text-gray-500">Show only discounted items</p>
                </div>
              </label>
            </div>
          </div>

          {/* Apply Button (Mobile) */}
          <div className="lg:hidden pt-4 border-t">
            <Button
              onClick={() => setIsOpen(false)}
              className="w-full"
              style={{ backgroundColor: primaryColor, color: 'white' }}
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </aside>
    </>
  )
}

