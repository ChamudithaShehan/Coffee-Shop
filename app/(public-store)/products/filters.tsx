'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { Search, Filter } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'

interface ProductFiltersProps {
  categories: any[]
  primaryColor: string
  onFiltersClick?: () => void
  hasActiveFilters?: boolean
}

export function ProductFilters({ categories, primaryColor, onFiltersClick, hasActiveFilters = false }: ProductFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest')

  // Sync state with URL parameters when they change (e.g., when sidebar filters update category)
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category') || ''
    if (categoryFromUrl !== category) {
      setCategory(categoryFromUrl)
    }
    const sortFromUrl = searchParams.get('sort') || 'newest'
    if (sortFromUrl !== sort && (sortFromUrl || sort !== 'newest')) {
      setSort(sortFromUrl || 'newest')
    }
    const searchFromUrl = searchParams.get('search') || ''
    if (searchFromUrl !== search) {
      setSearch(searchFromUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (sort && sort !== 'newest') params.set('sort', sort)
      
      const queryString = params.toString()
      router.push(`?${queryString}`)
    }, 500) // Debounce search

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (e.target.value) params.set('category', e.target.value)
    if (sort && sort !== 'newest') params.set('sort', sort)
    
    const queryString = params.toString()
    router.push(`?${queryString}`)
  }

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSort(e.target.value)
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (category) params.set('category', category)
    if (e.target.value && e.target.value !== 'newest') params.set('sort', e.target.value)
    
    const queryString = params.toString()
    router.push(`?${queryString}`)
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 sm:p-6 mb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Search - Full width on mobile, 2 columns on larger screens */}
        <div className="sm:col-span-2 lg:col-span-1 order-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm sm:text-base"
              style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="order-2">
          <select
            value={category}
            onChange={handleCategoryChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm sm:text-base"
            style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Sort / Order By */}
        <div className="order-3">
          <select
            value={sort}
            onChange={handleSortChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm sm:text-base"
            style={{ '--tw-ring-color': primaryColor } as React.CSSProperties}
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {/* Filters Button */}
        <div className="order-4">
          <Button
            onClick={onFiltersClick}
            variant="outline"
            className="w-full justify-center"
            style={{ borderColor: primaryColor }}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
            {hasActiveFilters && (
              <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: primaryColor, color: 'white' }}>
                Active
              </span>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}

