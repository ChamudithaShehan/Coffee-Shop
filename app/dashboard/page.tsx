'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Store, 
  Plus, 
  TrendingUp, 
  Users, 
  ShoppingCart,
  ShoppingBag,
  ExternalLink,
  Edit,
  Eye,
  DollarSign,
  CreditCard,
  Calendar,
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Package,
  Folder,
  MessageSquare,
  Settings,
  ChevronDown,
  ChevronUp
} from 'lucide-react'
import { getDemoStore, getDemoOrders } from '@/lib/demo-data'

interface Store {
  id: string
  storeName: string
  storeSlug: string
  businessName: string | null
  customDomain: string | null
  isActive: boolean
  billingStatus: string | null
  paymentDueDate: string | null
  lastPaymentDate: string | null
  createdAt: string
}

interface IncomeStats {
  totalIncome: number
  currentMonthIncome: number
  lastMonthIncome: number
  totalPaidStores: number
  activeSubscriptions: number
  averagePayment: number
  totalPayments: number
  storesWithPaidStatus: number
  pendingAmount: number
  pendingPaymentsCount: number
}

// Store Management Links Component
function StoreManagementLinks({ storeSlug }: { storeSlug: string }) {
  const [expanded, setExpanded] = useState(false)

  const links = [
    { name: 'Orders', href: `/seller/${storeSlug}/orders`, icon: ShoppingCart },
    { name: 'Products', href: `/seller/${storeSlug}/products`, icon: Package },
    { name: 'Categories', href: `/seller/${storeSlug}/categories`, icon: Folder },
    { name: 'Customers', href: `/seller/${storeSlug}/customers`, icon: Users },
    { name: 'Reviews', href: `/seller/${storeSlug}/reviews`, icon: MessageSquare },
    { name: 'Billing', href: `/seller/${storeSlug}/billing`, icon: CreditCard },
    { name: 'Settings', href: `/seller/${storeSlug}/settings`, icon: Settings },
  ]

  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        size="sm"
        className="w-full justify-between"
        onClick={() => setExpanded(!expanded)}
      >
        <span>Manage Store</span>
        {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </Button>
      {expanded && (
        <div className="grid grid-cols-2 gap-1 pt-1">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <Link key={link.name} href={link.href}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-xs h-8"
                >
                  <Icon className="h-3 w-3 mr-1.5" />
                  {link.name}
                </Button>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function DashboardPage() {
  const [stores, setStores] = useState<Store[]>([])
  const [incomeStats, setIncomeStats] = useState<IncomeStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [statsLoading, setStatsLoading] = useState(true)

  useEffect(() => {
    fetchStores()
    fetchIncomeStats()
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
        billingStatus: 'PAID',
        paymentDueDate: null,
        lastPaymentDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
      }]
      setStores(demoStores)
    } catch (error) {
      console.error('Error fetching stores:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchIncomeStats = () => {
    try {
      // Calculate income stats from demo orders
      const { orders } = getDemoOrders()
      const paidOrders = orders.filter(o => o.payment_status === 'PAID')
      
      const totalIncome = paidOrders.reduce((sum, order) => sum + order.total_amount, 0)
      
      const now = new Date()
      const currentMonth = now.getMonth()
      const currentYear = now.getFullYear()
      const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1
      const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear
      
      const currentMonthOrders = paidOrders.filter(o => {
        const orderDate = new Date(o.created_at)
        return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear
      })
      
      const lastMonthOrders = paidOrders.filter(o => {
        const orderDate = new Date(o.created_at)
        return orderDate.getMonth() === lastMonth && orderDate.getFullYear() === lastMonthYear
      })
      
      const currentMonthIncome = currentMonthOrders.reduce((sum, order) => sum + order.total_amount, 0)
      const lastMonthIncome = lastMonthOrders.reduce((sum, order) => sum + order.total_amount, 0)
      
      // Mock subscription data
      const demoStore = getDemoStore()
      const totalPaidStores = demoStore.isActive ? 1 : 0
      const activeSubscriptions = totalPaidStores
      const totalPayments = paidOrders.length
      const averagePayment = totalPayments > 0 ? totalIncome / totalPayments : 0
      const storesWithPaidStatus = totalPaidStores
      const pendingAmount = 0
      const pendingPaymentsCount = 0
      
        setIncomeStats({
        totalIncome,
        currentMonthIncome,
        lastMonthIncome,
        totalPaidStores,
        activeSubscriptions,
        averagePayment,
        totalPayments,
        storesWithPaidStatus,
        pendingAmount,
        pendingPaymentsCount,
        })
    } catch (error) {
      console.error('Error fetching income statistics:', error)
      setIncomeStats({
        totalIncome: 0,
        currentMonthIncome: 0,
        lastMonthIncome: 0,
        totalPaidStores: 0,
        activeSubscriptions: 0,
        averagePayment: 0,
        totalPayments: 0,
        storesWithPaidStatus: 0,
        pendingAmount: 0,
        pendingPaymentsCount: 0,
      })
    } finally {
      setStatsLoading(false)
    }
  }

  // Use the same logic as the home page to determine inactive stores
  // A store is inactive/payment overdue if:
  // 1. isActive is false, OR
  // 2. billingStatus is 'OVERDUE', OR
  // 3. paymentDueDate is more than 3 days in the past
  const now = Date.now()
  const threeDaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000)
  
  const isStoreInactive = (store: Store) => {
    return !store.isActive || 
      store.billingStatus === 'OVERDUE' ||
      (store.paymentDueDate && new Date(store.paymentDueDate) < threeDaysAgo)
  }
  
  const activeStores = stores.filter(s => !isStoreInactive(s)).length
  const inactiveStores = stores.filter(s => isStoreInactive(s)).length
  const totalStores = stores.length
  
  // Calculate stores by billing status
  const paidStores = stores.filter(s => s.billingStatus === 'PAID' && s.isActive).length
  const pendingStores = stores.filter(s => (s.billingStatus === 'PENDING' || !s.billingStatus) && s.isActive).length
  const overdueStores = stores.filter(s => isStoreInactive(s)).length

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">Manage and monitor your e-commerce stores</p>
      </div>

      {/* Store Statistics Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Total Stores
            </CardTitle>
            <Store className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{totalStores}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {activeStores} active stores
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-black dark:border-l-white dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Active Stores
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-gray-400 dark:text-gray-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{activeStores}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {totalStores > 0 ? Math.round((activeStores / totalStores) * 100) : 0}% of total
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-500 dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Inactive Stores
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{inactiveStores}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              {overdueStores} overdue payment{overdueStores !== 1 ? 's' : ''}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-500 dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Paid Stores
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{paidStores}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Up to date on payments
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-yellow-500 dark:bg-black dark:border-gray-800">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
              Pending Payment
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold dark:text-white">{pendingStores}</div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Awaiting payment
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Income Statistics Section */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Income Statistics</h2>
        {statsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          </div>
        ) : incomeStats !== null ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-l-4 border-l-green-500 dark:bg-black dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Income
                </CardTitle>
                <DollarSign className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold dark:text-white">
                  LKR {incomeStats.totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  All time revenue
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-blue-500 dark:bg-black dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  This Month
                </CardTitle>
                <Calendar className="h-4 w-4 text-blue-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold dark:text-white">
                  LKR {incomeStats.currentMonthIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {incomeStats.lastMonthIncome > 0 
                    ? `${((incomeStats.currentMonthIncome / incomeStats.lastMonthIncome - 1) * 100).toFixed(1)}% vs last month`
                    : 'No previous month data'
                  }
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500 dark:bg-black dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Paid Stores
                </CardTitle>
                <CreditCard className="h-4 w-4 text-purple-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold dark:text-white">{incomeStats.totalPaidStores}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {incomeStats.activeSubscriptions} active subscriptions
                </p>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-orange-500 dark:bg-black dark:border-gray-800">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Total Payments
                </CardTitle>
                <Activity className="h-4 w-4 text-orange-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold dark:text-white">{incomeStats.totalPayments}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Avg: LKR {incomeStats.averagePayment.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="dark:bg-black dark:border-gray-800">
            <CardContent className="pt-6">
              <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                Unable to load income statistics. Please check the browser console for errors.
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
                Note: If the saas_payments table doesn&apos;t exist yet, run the migration script first.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Additional Income Details */}
        {incomeStats && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-6">
            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Last Month Income
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold dark:text-white">
                  LKR {incomeStats.lastMonthIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </CardContent>
            </Card>

            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Stores with Paid Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold dark:text-white">{incomeStats.storesWithPaidStatus}</div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Currently paid up
                </p>
              </CardContent>
            </Card>

            <Card className="dark:bg-black dark:border-gray-800">
              <CardHeader>
                <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Pending Payments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-xl font-bold dark:text-white">
                  LKR {incomeStats.pendingAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {incomeStats.pendingPaymentsCount} pending payment{incomeStats.pendingPaymentsCount !== 1 ? 's' : ''}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Stores List */}
      <Card className="dark:bg-black dark:border-gray-800">
        <CardHeader>
          <div>
            <CardTitle className="dark:text-white">Your Stores</CardTitle>
            <CardDescription className="dark:text-gray-400">
              Manage all your e-commerce stores from one place
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          {stores.length === 0 ? (
            <div className="text-center py-12">
              <Store className="h-12 w-12 text-gray-400 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No stores yet</h3>
              <p className="text-gray-500 dark:text-gray-400 mb-6">Get started by creating your first store</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stores.map((store) => (
                <Card key={store.id} className="hover:shadow-lg transition-shadow dark:bg-black dark:border-gray-800">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-1 dark:text-white">
                          {store.businessName || store.storeName}
                        </CardTitle>
                        <CardDescription className="text-xs dark:text-gray-400">
                          {store.storeSlug}
                        </CardDescription>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <Badge 
                          variant={isStoreInactive(store) ? "secondary" : "default"}
                          className={isStoreInactive(store) ? "bg-gray-200 dark:bg-gray-800" : "bg-black text-white dark:bg-white dark:text-black"}
                        >
                          {isStoreInactive(store) ? 'Inactive' : 'Active'}
                        </Badge>
                        {store.billingStatus && (
                          <Badge 
                            variant="outline"
                            className={
                              store.billingStatus === 'PAID' 
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 border-green-300'
                                : store.billingStatus === 'OVERDUE'
                                ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 border-red-300'
                                : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400 border-yellow-300'
                            }
                          >
                            {store.billingStatus}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-sm">
                        <span className="font-medium text-gray-600 dark:text-gray-400">URL: </span>
                        <a
                          href={`/${store.storeSlug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1"
                        >
                          <span>/{store.storeSlug}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      {store.customDomain && (
                        <div className="text-sm">
                          <span className="font-medium text-gray-600 dark:text-gray-400">Domain: </span>
                          <span className="text-gray-900 dark:text-white">{store.customDomain}</span>
                        </div>
                      )}
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Created {new Date(store.createdAt).toLocaleDateString()}
                      </div>
                      {isStoreInactive(store) && (
                        <div className="text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                          {store.billingStatus === 'OVERDUE' 
                            ? '⚠️ Payment overdue - Store deactivated'
                            : store.paymentDueDate && new Date(store.paymentDueDate) < threeDaysAgo
                            ? '⚠️ Payment due date passed (more than 3 days)'
                            : !store.isActive
                            ? '⚠️ Store inactive'
                            : '⚠️ Payment pending'
                          }
                        </div>
                      )}
                      {store.paymentDueDate && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          Due: {new Date(store.paymentDueDate).toLocaleDateString()}
                        </div>
                      )}
                      {store.lastPaymentDate && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Last paid: {new Date(store.lastPaymentDate).toLocaleDateString()}
                        </div>
                      )}
                      <div className="flex gap-2 pt-2 border-t dark:border-gray-800">
                        <Link href={`/seller/${store.storeSlug}/overview`} className="flex-1">
                          <Button size="sm" className="w-full">
                            <ShoppingBag className="h-4 w-4 mr-2" />
                            Seller Dashboard
                          </Button>
                        </Link>
                      </div>
                      <div className="flex gap-2">
                        <Link href={`/${store.storeSlug}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            <Eye className="h-4 w-4 mr-2" />
                            View Store
                          </Button>
                        </Link>
                        <Link href={`/dashboard/stores/${store.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            <Edit className="h-4 w-4 mr-2" />
                            Settings
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
