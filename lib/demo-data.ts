/**
 * Demo Data Service for Coffee Shop Ecommerce
 * Provides all demo data for the application
 */

export interface DemoStore {
  id: string
  storeName: string
  storeSlug: string
  businessName: string | null
  primaryColor: string
  logoUrl: string | null
  heroTitle: string | null
  heroSubtitle: string | null
  heroImageUrl: string | null
  refundPolicyUrl: string | null
  privacyPolicyUrl: string | null
  termsUrl: string | null
  isActive: boolean
}

export interface DemoCategory {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  created_at: Date
}

export interface DemoProduct {
  id: string
  name: string
  description: string
  price: number
  compare_price: number | null
  stock: number
  sku: string
  images: string[]
  category_id: string | null
  is_active: boolean
  created_at: Date
}

export interface DemoOrder {
  id: string
  order_number: string
  customer_id: string | null
  customer_name: string
  customer_email: string
  customer_phone: string | null
  shipping_address: string
  shipping_city: string
  shipping_postal_code: string
  shipping_country: string
  subtotal: number
  shipping_cost: number
  total_amount: number
  status: string
  payment_status: string
  payment_method: string
  created_at: Date
  items: DemoOrderItem[]
}

export interface DemoOrderItem {
  id: string
  order_id: string
  product_id: string
  product_name: string
  quantity: number
  price: number
}

export interface DemoCustomer {
  id: string
  name: string
  email: string
  phone: string | null
  created_at: Date
}

export interface DemoReview {
  id: string
  product_id: string
  customer_id: string
  customer_name: string
  rating: number
  comment: string
  created_at: Date
  reply: string | null
}

// Demo Store Configuration
export const DEMO_STORE: DemoStore = {
  id: 'demo-store-1',
  storeName: 'Brew & Bean Coffee Co.',
  storeSlug: 'coffee-shop',
  businessName: 'Brew & Bean Coffee Co.',
  primaryColor: '#8B4513',
  logoUrl: '', // Empty to use coffee logo fallback
  heroTitle: 'Welcome to Brew & Bean',
  heroSubtitle: 'Premium Coffee & Artisan Pastries',
  heroImageUrl: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop', // Coffee beans
  refundPolicyUrl: null,
  privacyPolicyUrl: null,
  termsUrl: null,
  isActive: true,
}

// Demo Categories
export const DEMO_CATEGORIES: DemoCategory[] = [
  {
    id: 'cat-1',
    name: 'Coffee Beans',
    slug: 'coffee-beans',
    description: 'Premium single-origin and blend coffee beans',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-2',
    name: 'Espresso Drinks',
    slug: 'espresso-drinks',
    description: 'Rich and bold espresso-based beverages',
    image_url: 'https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-3',
    name: 'Cold Brew',
    slug: 'cold-brew',
    description: 'Smooth and refreshing cold brew coffee',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-4',
    name: 'Pastries & Snacks',
    slug: 'pastries-snacks',
    description: 'Fresh baked pastries and delicious snacks',
    image_url: 'https://images.pexels.com/photos/1854652/pexels-photo-1854652.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-5',
    name: 'Merchandise',
    slug: 'merchandise',
    description: 'Coffee mugs, apparel, and accessories',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-6',
    name: 'Gift Sets',
    slug: 'gift-sets',
    description: 'Perfect gift sets for coffee lovers',
    image_url: 'https://images.pexels.com/photos/1695052/pexels-photo-1695052.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-7',
    name: 'Specialty Coffee',
    slug: 'specialty-coffee',
    description: 'Award-winning specialty and single-origin coffees',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-8',
    name: 'Coffee Equipment',
    slug: 'coffee-equipment',
    description: 'Brewing equipment, grinders, and accessories',
    image_url: 'https://images.pexels.com/photos/1459339/pexels-photo-1459339.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-9',
    name: 'Organic Coffee',
    slug: 'organic-coffee',
    description: 'Certified organic and fair trade coffee beans',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-10',
    name: 'Decaf Coffee',
    slug: 'decaf-coffee',
    description: 'Delicious decaffeinated coffee options',
    image_url: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-11',
    name: 'Coffee Subscriptions',
    slug: 'coffee-subscriptions',
    description: 'Monthly coffee subscription plans',
    image_url: 'https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
  {
    id: 'cat-12',
    name: 'Tea & Alternatives',
    slug: 'tea-alternatives',
    description: 'Premium teas and coffee alternatives',
    image_url: 'https://images.pexels.com/photos/1638280/pexels-photo-1638280.jpeg?auto=compress&cs=tinysrgb&w=500&h=500&fit=crop',
    created_at: new Date('2024-01-01'),
  },
]

// Demo Products
export const DEMO_PRODUCTS: DemoProduct[] = [
  // Coffee Beans
  {
    id: 'prod-1',
    name: 'Ethiopian Yirgacheffe',
    description: 'Single-origin Ethiopian coffee with bright citrus notes and floral aroma. Light roast, perfect for pour-over.',
    price: 24.99,
    compare_price: 29.99,
    stock: 50,
    sku: 'CB-ETH-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-1',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-2',
    name: 'Colombian Supremo',
    description: 'Smooth and balanced Colombian coffee with caramel and nutty flavors. Medium roast, great for espresso.',
    price: 22.99,
    compare_price: null,
    stock: 75,
    sku: 'CB-COL-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-1',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-3',
    name: 'Sumatran Dark Roast',
    description: 'Bold and earthy Sumatran coffee with chocolate undertones. Dark roast, perfect for strong coffee lovers.',
    price: 26.99,
    compare_price: 31.99,
    stock: 40,
    sku: 'CB-SUM-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-1',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-4',
    name: 'House Blend',
    description: 'Our signature blend combining beans from three regions. Balanced, smooth, and versatile.',
    price: 19.99,
    compare_price: null,
    stock: 100,
    sku: 'CB-HB-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-1',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  // Espresso Drinks
  {
    id: 'prod-5',
    name: 'Classic Espresso',
    description: 'Single shot of our premium espresso. Rich, bold, and full-bodied.',
    price: 3.50,
    compare_price: null,
    stock: 999,
    sku: 'ESP-CLASSIC-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-2',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-6',
    name: 'Cappuccino',
    description: 'Espresso with steamed milk and a layer of foam. Perfect balance of coffee and milk.',
    price: 4.99,
    compare_price: 5.99,
    stock: 999,
    sku: 'ESP-CAPP-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-2',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-7',
    name: 'Latte',
    description: 'Smooth espresso with steamed milk. Creamy and comforting.',
    price: 5.49,
    compare_price: null,
    stock: 999,
    sku: 'ESP-LATTE-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-2',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-8',
    name: 'Americano',
    description: 'Espresso with hot water. Strong and smooth, perfect for those who love black coffee.',
    price: 3.99,
    compare_price: null,
    stock: 999,
    sku: 'ESP-AMER-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-2',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  // Cold Brew
  {
    id: 'prod-9',
    name: 'Original Cold Brew',
    description: 'Smooth and refreshing cold brew coffee. Brewed for 18 hours for maximum flavor.',
    price: 5.99,
    compare_price: 6.99,
    stock: 999,
    sku: 'CB-ORIG-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-3',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-10',
    name: 'Nitro Cold Brew',
    description: 'Cold brew infused with nitrogen for a creamy, smooth texture. Like a coffee beer!',
    price: 6.99,
    compare_price: null,
    stock: 999,
    sku: 'CB-NITRO-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-3',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-11',
    name: 'Vanilla Cold Brew',
    description: 'Our original cold brew with a hint of vanilla. Sweet and refreshing.',
    price: 6.49,
    compare_price: null,
    stock: 999,
    sku: 'CB-VAN-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-3',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  // Pastries
  {
    id: 'prod-12',
    name: 'Butter Croissant',
    description: 'Flaky, buttery croissant baked fresh daily. Perfect with your morning coffee.',
    price: 3.99,
    compare_price: null,
    stock: 30,
    sku: 'PAST-CROISSANT-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-4',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-13',
    name: 'Blueberry Muffin',
    description: 'Moist muffin loaded with fresh blueberries. A customer favorite!',
    price: 4.49,
    compare_price: 4.99,
    stock: 25,
    sku: 'PAST-MUFFIN-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-4',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-14',
    name: 'Chocolate Chip Cookie',
    description: 'Classic chocolate chip cookie. Crispy edges, chewy center.',
    price: 2.99,
    compare_price: null,
    stock: 50,
    sku: 'PAST-COOKIE-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-4',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-15',
    name: 'Almond Danish',
    description: 'Flaky pastry with almond filling and sliced almonds on top.',
    price: 4.99,
    compare_price: null,
    stock: 20,
    sku: 'PAST-DANISH-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-4',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  // Merchandise
  {
    id: 'prod-16',
    name: 'Ceramic Coffee Mug',
    description: 'Beautiful handcrafted ceramic mug. Perfect for your morning brew.',
    price: 18.99,
    compare_price: 24.99,
    stock: 40,
    sku: 'MERCH-MUG-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-5',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-17',
    name: 'Coffee T-Shirt',
    description: 'Comfortable cotton t-shirt with our logo. Available in multiple sizes.',
    price: 24.99,
    compare_price: null,
    stock: 60,
    sku: 'MERCH-TEE-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-5',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-18',
    name: 'Gift Card $25',
    description: 'Give the gift of great coffee! $25 gift card redeemable in-store or online.',
    price: 25.00,
    compare_price: null,
    stock: 999,
    sku: 'GIFT-25-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-6',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-19',
    name: 'Gift Card $50',
    description: 'Give the gift of great coffee! $50 gift card redeemable in-store or online.',
    price: 50.00,
    compare_price: null,
    stock: 999,
    sku: 'GIFT-50-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-6',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'prod-20',
    name: 'Coffee Lover Gift Set',
    description: 'Perfect gift set including 1lb coffee beans, ceramic mug, and gift card. Great for coffee enthusiasts!',
    price: 49.99,
    compare_price: 64.99,
    stock: 15,
    sku: 'GIFT-SET-001',
    images: ['https://images.pexels.com/photos/302899/pexels-photo-302899.jpeg?auto=compress&cs=tinysrgb&w=800&h=800&fit=crop'],
    category_id: 'cat-6',
    is_active: true,
    created_at: new Date('2024-01-15'),
  },
]

// Demo Customers
export const DEMO_CUSTOMERS: DemoCustomer[] = [
  {
    id: 'cust-1',
    name: 'John Smith',
    email: 'john.smith@example.com',
    phone: '+1-555-0101',
    created_at: new Date('2024-01-10'),
  },
  {
    id: 'cust-2',
    name: 'Sarah Johnson',
    email: 'sarah.j@example.com',
    phone: '+1-555-0102',
    created_at: new Date('2024-01-12'),
  },
  {
    id: 'cust-3',
    name: 'Michael Brown',
    email: 'm.brown@example.com',
    phone: '+1-555-0103',
    created_at: new Date('2024-01-15'),
  },
  {
    id: 'cust-4',
    name: 'Emily Davis',
    email: 'emily.davis@example.com',
    phone: '+1-555-0104',
    created_at: new Date('2024-01-18'),
  },
  {
    id: 'cust-5',
    name: 'David Wilson',
    email: 'd.wilson@example.com',
    phone: '+1-555-0105',
    created_at: new Date('2024-01-20'),
  },
]

// Demo Orders
export const DEMO_ORDERS: DemoOrder[] = [
  {
    id: 'order-1',
    order_number: 'ORD-2024-001',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    customer_email: 'john.smith@example.com',
    customer_phone: '+1-555-0101',
    shipping_address: '123 Main St',
    shipping_city: 'New York',
    shipping_postal_code: '10001',
    shipping_country: 'USA',
    subtotal: 49.98,
    shipping_cost: 5.99,
    total_amount: 55.97,
    status: 'DELIVERED',
    payment_status: 'PAID',
    payment_method: 'CREDIT_CARD',
    created_at: new Date('2024-01-25'),
    items: [
      {
        id: 'item-1',
        order_id: 'order-1',
        product_id: 'prod-1',
        product_name: 'Ethiopian Yirgacheffe',
        quantity: 2,
        price: 24.99,
      },
    ],
  },
  {
    id: 'order-2',
    order_number: 'ORD-2024-002',
    customer_id: 'cust-2',
    customer_name: 'Sarah Johnson',
    customer_email: 'sarah.j@example.com',
    customer_phone: '+1-555-0102',
    shipping_address: '456 Oak Ave',
    shipping_city: 'Los Angeles',
    shipping_postal_code: '90001',
    shipping_country: 'USA',
    subtotal: 89.97,
    shipping_cost: 7.99,
    total_amount: 97.96,
    status: 'SHIPPED',
    payment_status: 'PAID',
    payment_method: 'CREDIT_CARD',
    created_at: new Date('2024-01-26'),
    items: [
      {
        id: 'item-2',
        order_id: 'order-2',
        product_id: 'prod-6',
        product_name: 'Cappuccino',
        quantity: 3,
        price: 4.99,
      },
      {
        id: 'item-3',
        order_id: 'order-2',
        product_id: 'prod-12',
        product_name: 'Butter Croissant',
        quantity: 5,
        price: 3.99,
      },
    ],
  },
  {
    id: 'order-3',
    order_number: 'ORD-2024-003',
    customer_id: 'cust-3',
    customer_name: 'Michael Brown',
    customer_email: 'm.brown@example.com',
    customer_phone: '+1-555-0103',
    shipping_address: '789 Pine Rd',
    shipping_city: 'Chicago',
    shipping_postal_code: '60601',
    shipping_country: 'USA',
    subtotal: 49.99,
    shipping_cost: 0,
    total_amount: 49.99,
    status: 'PROCESSING',
    payment_status: 'PAID',
    payment_method: 'COD',
    created_at: new Date('2024-01-27'),
    items: [
      {
        id: 'item-4',
        order_id: 'order-3',
        product_id: 'prod-20',
        product_name: 'Coffee Lover Gift Set',
        quantity: 1,
        price: 49.99,
      },
    ],
  },
  {
    id: 'order-4',
    order_number: 'ORD-2024-004',
    customer_id: 'cust-4',
    customer_name: 'Emily Davis',
    customer_email: 'emily.davis@example.com',
    customer_phone: '+1-555-0104',
    shipping_address: '321 Elm St',
    shipping_city: 'Houston',
    shipping_postal_code: '77001',
    shipping_country: 'USA',
    subtotal: 22.99,
    shipping_cost: 4.99,
    total_amount: 27.98,
    status: 'PENDING',
    payment_status: 'PENDING',
    payment_method: 'CREDIT_CARD',
    created_at: new Date('2024-01-28'),
    items: [
      {
        id: 'item-5',
        order_id: 'order-4',
        product_id: 'prod-2',
        product_name: 'Colombian Supremo',
        quantity: 1,
        price: 22.99,
      },
    ],
  },
  {
    id: 'order-5',
    order_number: 'ORD-2024-005',
    customer_id: 'cust-5',
    customer_name: 'David Wilson',
    customer_email: 'd.wilson@example.com',
    customer_phone: '+1-555-0105',
    shipping_address: '654 Maple Dr',
    shipping_city: 'Phoenix',
    shipping_postal_code: '85001',
    shipping_country: 'USA',
    subtotal: 74.97,
    shipping_cost: 6.99,
    total_amount: 81.96,
    status: 'DELIVERED',
    payment_status: 'PAID',
    payment_method: 'CREDIT_CARD',
    created_at: new Date('2024-01-29'),
    items: [
      {
        id: 'item-6',
        order_id: 'order-5',
        product_id: 'prod-3',
        product_name: 'Sumatran Dark Roast',
        quantity: 2,
        price: 26.99,
      },
      {
        id: 'item-7',
        order_id: 'order-5',
        product_id: 'prod-16',
        product_name: 'Ceramic Coffee Mug',
        quantity: 1,
        price: 18.99,
      },
    ],
  },
]

// Demo Reviews
export const DEMO_REVIEWS: DemoReview[] = [
  {
    id: 'rev-1',
    product_id: 'prod-1',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    rating: 5,
    comment: 'Amazing coffee! The citrus notes are incredible. Best Ethiopian coffee I\'ve tried.',
    created_at: new Date('2024-01-26'),
    reply: 'Thank you for your kind words! We\'re so glad you enjoyed it.',
  },
  {
    id: 'rev-2',
    product_id: 'prod-1',
    customer_id: 'cust-2',
    customer_name: 'Sarah Johnson',
    rating: 4,
    comment: 'Great flavor, smooth finish. Will definitely order again.',
    created_at: new Date('2024-01-27'),
    reply: null,
  },
  {
    id: 'rev-3',
    product_id: 'prod-6',
    customer_id: 'cust-3',
    customer_name: 'Michael Brown',
    rating: 5,
    comment: 'Perfect cappuccino! The foam is just right and the espresso is bold.',
    created_at: new Date('2024-01-28'),
    reply: null,
  },
  {
    id: 'rev-4',
    product_id: 'prod-9',
    customer_id: 'cust-4',
    customer_name: 'Emily Davis',
    rating: 5,
    comment: 'Love the cold brew! So smooth and refreshing. Perfect for hot days.',
    created_at: new Date('2024-01-29'),
    reply: 'We\'re thrilled you love it! Our cold brew is brewed for 18 hours for that smooth taste.',
  },
  {
    id: 'rev-5',
    product_id: 'prod-12',
    customer_id: 'cust-5',
    customer_name: 'David Wilson',
    rating: 4,
    comment: 'Delicious croissant! Flaky and buttery, just like in Paris.',
    created_at: new Date('2024-01-30'),
    reply: null,
  },
  {
    id: 'rev-6',
    product_id: 'prod-16',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    rating: 5,
    comment: 'Beautiful mug! Great quality and perfect size. My new favorite coffee mug.',
    created_at: new Date('2024-01-31'),
    reply: null,
  },
  {
    id: 'rev-7',
    product_id: 'prod-2',
    customer_id: 'cust-2',
    customer_name: 'Sarah Johnson',
    rating: 5,
    comment: 'Excellent Colombian coffee! Smooth and balanced, perfect for my morning routine.',
    created_at: new Date('2024-02-01'),
    reply: 'Thank you! We\'re so glad you enjoy it.',
  },
  {
    id: 'rev-8',
    product_id: 'prod-3',
    customer_id: 'cust-3',
    customer_name: 'Michael Brown',
    rating: 4,
    comment: 'Strong and bold, exactly what I was looking for. Great dark roast!',
    created_at: new Date('2024-02-02'),
    reply: null,
  },
  {
    id: 'rev-9',
    product_id: 'prod-5',
    customer_id: 'cust-4',
    customer_name: 'Emily Davis',
    rating: 5,
    comment: 'Perfect espresso shot! Rich and full-bodied, just like in Italy.',
    created_at: new Date('2024-02-03'),
    reply: null,
  },
  {
    id: 'rev-10',
    product_id: 'prod-7',
    customer_id: 'cust-5',
    customer_name: 'David Wilson',
    rating: 5,
    comment: 'Amazing latte! Creamy and smooth, my go-to drink now.',
    created_at: new Date('2024-02-04'),
    reply: null,
  },
  {
    id: 'rev-11',
    product_id: 'prod-10',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    rating: 5,
    comment: 'Nitro cold brew is incredible! So smooth and creamy. Highly recommend!',
    created_at: new Date('2024-02-05'),
    reply: 'We\'re thrilled you love it! The nitrogen infusion makes it extra smooth.',
  },
  {
    id: 'rev-12',
    product_id: 'prod-13',
    customer_id: 'cust-2',
    customer_name: 'Sarah Johnson',
    rating: 5,
    comment: 'Best blueberry muffin I\'ve ever had! Moist, flavorful, and loaded with blueberries.',
    created_at: new Date('2024-02-06'),
    reply: null,
  },
  {
    id: 'rev-13',
    product_id: 'prod-17',
    customer_id: 'cust-3',
    customer_name: 'Michael Brown',
    rating: 4,
    comment: 'Comfortable t-shirt with great design. Good quality cotton.',
    created_at: new Date('2024-02-07'),
    reply: null,
  },
  {
    id: 'rev-14',
    product_id: 'prod-20',
    customer_id: 'cust-4',
    customer_name: 'Emily Davis',
    rating: 5,
    comment: 'Perfect gift set! Everything is high quality. The recipient loved it!',
    created_at: new Date('2024-02-08'),
    reply: 'Thank you for choosing our gift set! We\'re so happy they loved it.',
  },
  {
    id: 'rev-15',
    product_id: 'prod-4',
    customer_id: 'cust-5',
    customer_name: 'David Wilson',
    rating: 4,
    comment: 'Great house blend! Versatile and smooth, works well for any brewing method.',
    created_at: new Date('2024-02-09'),
    reply: null,
  },
  {
    id: 'rev-16',
    product_id: 'prod-8',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    rating: 5,
    comment: 'Perfect Americano! Strong and smooth, exactly what I needed.',
    created_at: new Date('2024-02-10'),
    reply: null,
  },
  {
    id: 'rev-17',
    product_id: 'prod-11',
    customer_id: 'cust-2',
    customer_name: 'Sarah Johnson',
    rating: 4,
    comment: 'Vanilla cold brew is delicious! Sweet but not overpowering.',
    created_at: new Date('2024-02-11'),
    reply: null,
  },
  {
    id: 'rev-18',
    product_id: 'prod-14',
    customer_id: 'cust-3',
    customer_name: 'Michael Brown',
    rating: 5,
    comment: 'Best chocolate chip cookie! Crispy edges, chewy center, just perfect.',
    created_at: new Date('2024-02-12'),
    reply: 'We bake them fresh daily! So glad you enjoyed it.',
  },
  {
    id: 'rev-19',
    product_id: 'prod-15',
    customer_id: 'cust-4',
    customer_name: 'Emily Davis',
    rating: 4,
    comment: 'Delicious almond danish! Flaky pastry with great almond flavor.',
    created_at: new Date('2024-02-13'),
    reply: null,
  },
  {
    id: 'rev-20',
    product_id: 'prod-12',
    customer_id: 'cust-1',
    customer_name: 'John Smith',
    rating: 5,
    comment: 'Perfect croissant! Buttery and flaky, pairs perfectly with coffee.',
    created_at: new Date('2024-02-14'),
    reply: null,
  },
]

// Helper functions to get demo data
export function getDemoStore(storeSlug?: string): DemoStore {
  return DEMO_STORE
}

export function getDemoCategories(): DemoCategory[] {
  return DEMO_CATEGORIES
}

export function getDemoCategoryBySlug(slug: string): DemoCategory | null {
  return DEMO_CATEGORIES.find(cat => cat.slug === slug) || null
}

export function getDemoCategoryById(id: string): DemoCategory | null {
  return DEMO_CATEGORIES.find(cat => cat.id === id) || null
}

export function getDemoProducts(filters?: {
  category?: string
  search?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  onSale?: boolean
  sort?: string
  limit?: number
  offset?: number
}): { products: DemoProduct[], total: number } {
  let filtered = [...DEMO_PRODUCTS].filter(p => p.is_active)

  if (filters?.category) {
    const category = DEMO_CATEGORIES.find(c => c.slug === filters.category)
    if (category) {
      filtered = filtered.filter(p => p.category_id === category.id)
    }
  }

  if (filters?.search) {
    const searchLower = filters.search.toLowerCase()
    filtered = filtered.filter(p =>
      p.name.toLowerCase().includes(searchLower) ||
      p.description.toLowerCase().includes(searchLower)
    )
  }

  if (filters?.minPrice !== undefined) {
    filtered = filtered.filter(p => p.price >= filters.minPrice!)
  }

  if (filters?.maxPrice !== undefined) {
    filtered = filtered.filter(p => p.price <= filters.maxPrice!)
  }

  if (filters?.inStock) {
    filtered = filtered.filter(p => p.stock > 0)
  }

  if (filters?.onSale) {
    filtered = filtered.filter(p => p.compare_price !== null && p.compare_price > p.price)
  }

  // Sorting
  if (filters?.sort) {
    switch (filters.sort) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price)
        break
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price)
        break
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'newest':
      default:
        filtered.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
        break
    }
  }

  const total = filtered.length
  const offset = filters?.offset || 0
  const limit = filters?.limit || filtered.length

  return {
    products: filtered.slice(offset, offset + limit),
    total,
  }
}

export function getDemoProductById(id: string): DemoProduct | null {
  return DEMO_PRODUCTS.find(p => p.id === id) || null
}

export function getDemoOrders(filters?: {
  status?: string
  paymentStatus?: string
  limit?: number
  offset?: number
}): { orders: DemoOrder[], total: number } {
  let filtered = [...DEMO_ORDERS]

  if (filters?.status) {
    filtered = filtered.filter(o => o.status === filters.status)
  }

  if (filters?.paymentStatus) {
    filtered = filtered.filter(o => o.payment_status === filters.paymentStatus)
  }

  filtered.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())

  const total = filtered.length
  const offset = filters?.offset || 0
  const limit = filters?.limit || filtered.length

  return {
    orders: filtered.slice(offset, offset + limit),
    total,
  }
}

export function getDemoOrderById(id: string): DemoOrder | null {
  return DEMO_ORDERS.find(o => o.id === id) || null
}

export function getDemoOrderByNumber(orderNumber: string): DemoOrder | null {
  return DEMO_ORDERS.find(o => o.order_number === orderNumber) || null
}

export function getDemoCustomers(filters?: {
  limit?: number
  offset?: number
}): { customers: DemoCustomer[], total: number } {
  const customers = [...DEMO_CUSTOMERS].sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
  const total = customers.length
  const offset = filters?.offset || 0
  const limit = filters?.limit || customers.length

  return {
    customers: customers.slice(offset, offset + limit),
    total,
  }
}

export function getDemoCustomerById(id: string): DemoCustomer | null {
  return DEMO_CUSTOMERS.find(c => c.id === id) || null
}

export function getDemoReviewsByProductId(productId: string): DemoReview[] {
  return DEMO_REVIEWS.filter(r => r.product_id === productId)
    .sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
}

export function getDemoReviews(filters?: {
  limit?: number
  offset?: number
}): { reviews: DemoReview[], total: number } {
  const reviews = [...DEMO_REVIEWS].sort((a, b) => b.created_at.getTime() - a.created_at.getTime())
  const total = reviews.length
  const offset = filters?.offset || 0
  const limit = filters?.limit || reviews.length

  return {
    reviews: reviews.slice(offset, offset + limit),
    total,
  }
}

export function getProductRating(productId: string): { average: number, count: number } {
  const reviews = DEMO_REVIEWS.filter(r => r.product_id === productId)
  if (reviews.length === 0) {
    return { average: 0, count: 0 }
  }
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0)
  return {
    average: sum / reviews.length,
    count: reviews.length,
  }
}

