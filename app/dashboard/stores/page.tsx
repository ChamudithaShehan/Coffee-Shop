'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { CreateStoreModal } from '@/components/create-store-modal'
import { 
  Store, 
  Plus, 
  ExternalLink,
  Edit,
  Eye,
  Search,
  Filter,
  ShoppingCart,
  Package,
  Folder,
  Users,
  MessageSquare,
  CreditCard,
  Settings,
  ShoppingBag,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { getDemoStore } from '@/lib/demo-data'

interface Store {
  id: string
  storeName: string
  storeSlug: string
  businessName: string | null
  customDomain: string | null
  isActive: boolean
  createdAt: string
}

export default function StoresPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [createStoreOpen, setCreateStoreOpen] = useState(false)

  useEffect(() => {
    fetchStores()
  }, [])

  const fetchStores = () => {
    try {
      // Use demo store data
      const demoStore = getDemoStore()
      const demoStores: Store[] = [{
        id: demoStore.id,
        storeName: demoStore.storeName,
        storeSlug: demoStore.storeSlug,
        businessName: demoStore.businessName,
        customDomain: null,
        isActive: demoStore.isActive,
        createdAt: new Date().toISOString(),
      }]
      setStores(demoStores)
    } catch (error) {
      console.error('Error fetching stores:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredStores = stores.filter(store => 
    store.storeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    store.storeSlug.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (store.businessName && store.businessName.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  // Store Actions Cell Component
  function StoreActionsCell({ storeSlug, storeId }: { storeSlug: string, storeId: string }) {
    const [expanded, setExpanded] = useState(false)

    const sellerLinks = [
      { name: 'Overview', href: `/seller/${storeSlug}/overview`, icon: ShoppingBag },
      { name: 'Orders', href: `/seller/${storeSlug}/orders`, icon: ShoppingCart },
      { name: 'Products', href: `/seller/${storeSlug}/products`, icon: Package },
      { name: 'Categories', href: `/seller/${storeSlug}/categories`, icon: Folder },
      { name: 'Customers', href: `/seller/${storeSlug}/customers`, icon: Users },
      { name: 'Reviews', href: `/seller/${storeSlug}/reviews`, icon: MessageSquare },
      { name: 'Billing', href: `/seller/${storeSlug}/billing`, icon: CreditCard },
      { name: 'Settings', href: `/seller/${storeSlug}/settings`, icon: Settings },
    ]

    return (
      <div className="flex justify-end gap-2 items-center">
        <Link href={`/${storeSlug}`}>
          <Button variant="ghost" size="sm" className="focus:ring-2 focus:ring-black dark:focus:ring-white">
            <Eye className="h-4 w-4" />
          </Button>
        </Link>
        <Link href={`/dashboard/stores/${storeId}`}>
          <Button variant="ghost" size="sm" className="focus:ring-2 focus:ring-black dark:focus:ring-white">
            <Edit className="h-4 w-4" />
          </Button>
        </Link>
        <div className="relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="focus:ring-2 focus:ring-black dark:focus:ring-white"
          >
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          {expanded && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-black border dark:border-gray-800 rounded-md shadow-lg z-10 py-1">
              {sellerLinks.map((link) => {
                const Icon = link.icon
                return (
                  <Link key={link.name} href={link.href}>
                    <button className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-900 flex items-center gap-2 dark:text-white">
                      <Icon className="h-4 w-4" />
                      {link.name}
                    </button>
                  </Link>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading stores...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Stores</h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Manage all your e-commerce stores</p>
        </div>
        <Button
          onClick={() => setCreateStoreOpen(true)}
          className="focus:ring-2 focus:ring-black dark:focus:ring-white"
        >
          <Plus className="h-4 w-4 mr-2" />
          New Store
        </Button>
      </div>

      {/* Search and Filters */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
              <Input
                placeholder="Search stores by name, slug, or business name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 dark:bg-black dark:border-gray-800 dark:text-white focus:ring-2 focus:ring-black dark:focus:ring-white"
              />
            </div>
            <Button 
              variant="outline"
              className="focus:ring-2 focus:ring-black dark:focus:ring-white dark:border-gray-800 dark:text-white dark:hover:bg-gray-900"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stores Table */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <CardTitle className="dark:text-white">All Stores ({filteredStores.length})</CardTitle>
          <CardDescription className="dark:text-gray-400">
            Complete list of all your stores
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredStores.length === 0 ? (
            <div className="text-center py-12">
              <Store className="h-12 w-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {searchQuery ? 'No stores found' : 'No stores yet'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">
                {searchQuery 
                  ? 'Try adjusting your search query'
                  : 'Get started by creating your first store'
                }
              </p>
            </div>
          ) : (
            <div className="rounded-md border dark:border-gray-800">
              <Table>
                <TableHeader>
                  <TableRow className="dark:border-gray-800">
                    <TableHead className="dark:text-white">Store Name</TableHead>
                    <TableHead className="dark:text-white">Slug</TableHead>
                    <TableHead className="dark:text-white">Domain</TableHead>
                    <TableHead className="dark:text-white">Status</TableHead>
                    <TableHead className="dark:text-white">Created</TableHead>
                    <TableHead className="text-right dark:text-white">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStores.map((store) => (
                    <TableRow key={store.id} className="dark:border-gray-800">
                      <TableCell className="font-medium dark:text-white">
                        {store.businessName || store.storeName}
                      </TableCell>
                      <TableCell>
                        <code className="text-xs bg-gray-100 dark:bg-gray-900 dark:text-white px-2 py-1 rounded">
                          {store.storeSlug}
                        </code>
                      </TableCell>
                      <TableCell className="dark:text-white">
                        {store.customDomain ? (
                          <span className="text-sm">{store.customDomain}</span>
                        ) : (
                          <span className="text-sm text-gray-400 dark:text-gray-500">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={store.isActive ? "default" : "secondary"}
                          className={store.isActive ? "bg-black text-white dark:bg-white dark:text-black" : "bg-gray-200 dark:bg-gray-800"}
                        >
                          {store.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                        {new Date(store.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <StoreActionsCell storeSlug={store.storeSlug} storeId={store.id} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create Store Modal */}
      <CreateStoreModal open={createStoreOpen} onOpenChange={setCreateStoreOpen} />
    </div>
  )
}
