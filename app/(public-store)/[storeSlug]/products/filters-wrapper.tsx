'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { ProductFilters } from './filters'
import { SidebarFilters } from './sidebar-filters'

interface FiltersWrapperProps {
  categories: any[]
  primaryColor: string
}

export function FiltersWrapper({ categories, primaryColor }: FiltersWrapperProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const searchParams = useSearchParams()
  
  // Check if there are active filters (price range, in stock, on sale)
  const hasActiveFilters = !!(
    searchParams.get('minPrice') || 
    searchParams.get('maxPrice') || 
    searchParams.get('inStock') === 'true' || 
    searchParams.get('onSale') === 'true'
  )

  const handleFiltersToggle = () => {
    setIsFiltersOpen(!isFiltersOpen)
  }

  return (
    <>
      <ProductFilters 
        categories={categories} 
        primaryColor={primaryColor}
        onFiltersClick={handleFiltersToggle}
        hasActiveFilters={hasActiveFilters}
      />
      {/* Sidebar - Works on both mobile and desktop */}
      <SidebarFilters 
        categories={categories} 
        primaryColor={primaryColor}
        isOpen={isFiltersOpen}
        onClose={() => setIsFiltersOpen(false)}
      />
    </>
  )
}

