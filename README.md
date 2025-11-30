# SaaS E-Commerce Platform - Demo Version

A fully functional **static demo** of a multi-tenant SaaS e-commerce platform built with Next.js 14. Perfect for showcasing e-commerce functionality without requiring a database setup. All features work with mock data stored in localStorage and demo data files.

## 🎯 Demo Version Overview

This is a **static demo version** that works entirely client-side with mock data. No database setup required! All features are functional:

- ✅ Complete shopping experience (browse, cart, wishlist, checkout)
- ✅ Order management and tracking
- ✅ Customer accounts and order history
- ✅ Seller dashboard for store management
- ✅ Admin dashboard for platform management
- ✅ Product reviews and ratings
- ✅ Billing and payment simulation
- ✅ All data persists in browser localStorage

## 🚀 Quick Start (Demo Mode)

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Development Server

```bash
npm run dev
```

### 3. Access the Application

Visit `http://localhost:3000` to see the demo store.

**No database setup required!** Everything works with mock data.

## 👥 User Roles & Access

### 1. **Customer (Public User)**

**Access:** Public storefront - No login required for browsing

**Features:**
- Browse products and categories
- Add items to cart and wishlist
- View product details and reviews
- Place orders
- Create customer account
- View order history
- Submit product reviews

**Access URLs:**
- Store Homepage: `http://localhost:3000` or `http://localhost:3000/coffee-shop`
- Products: `http://localhost:3000/products` or `http://localhost:3000/coffee-shop/products`
- Cart: `http://localhost:3000/cart` or `http://localhost:3000/coffee-shop/cart`
- Wishlist: `http://localhost:3000/wishlist` or `http://localhost:3000/coffee-shop/wishlist`
- Customer Login: `http://localhost:3000/account/login` or `http://localhost:3000/coffee-shop/account/login`
- Customer Orders: `http://localhost:3000/account/orders` or `http://localhost:3000/coffee-shop/account/orders`

**Demo Customer Account:**
- Any email/password works (mocked authentication)
- Orders are stored in localStorage
- Cart and wishlist persist across sessions

### 2. **Seller (Store Owner)**

**Access:** Store-specific dashboard for managing a single store

**Features:**
- View store overview and statistics
- Manage orders (view, update status, track payments)
- Manage products (view, add, edit, delete)
- Manage categories
- View customers and their order history
- Manage product reviews
- Handle billing and payments
- Store settings and customization

**Login URL:** `http://localhost:3000/seller/login`

**Demo Seller Login:**
- **Email:** Any email (e.g., `seller@example.com`)
- **Password:** Any password
- **Auto-redirects to:** `/seller/coffee-shop/overview`

**Seller Dashboard URLs:**
- Overview: `http://localhost:3000/seller/coffee-shop/overview`
- Orders: `http://localhost:3000/seller/coffee-shop/orders`
- Products: `http://localhost:3000/seller/coffee-shop/products`
- Categories: `http://localhost:3000/seller/coffee-shop/categories`
- Customers: `http://localhost:3000/seller/coffee-shop/customers`
- Reviews: `http://localhost:3000/seller/coffee-shop/reviews`
- Billing: `http://localhost:3000/seller/coffee-shop/billing`
- Settings: `http://localhost:3000/seller/coffee-shop/settings`

**Quick Access:** Click the "Admin" button in the store header to go directly to the seller dashboard.

### 3. **Admin (Platform Administrator)**

**Access:** Platform-level dashboard for managing all stores

**Features:**
- View all stores in the platform
- View platform statistics (total stores, income, etc.)
- Access individual store management links
- Platform-level settings

**Login URL:** `http://localhost:3000/login`

**Demo Admin Login:**
- **Email:** Any email (e.g., `admin@example.com`)
- **Password:** Any password
- **Auto-redirects to:** `/dashboard`

**Admin Dashboard URLs:**
- Main Dashboard: `http://localhost:3000/dashboard`
- All Stores: `http://localhost:3000/dashboard/stores`
- Store Details: `http://localhost:3000/dashboard/stores/[storeId]`
- Settings: `http://localhost:3000/dashboard/settings`

## 📊 Demo Data

The application comes with pre-populated demo data:

### Demo Store
- **Store Name:** Brew & Bean Coffee Co.
- **Store Slug:** `coffee-shop`
- **Products:** 20+ coffee products across 6 categories
- **Orders:** 10+ sample orders
- **Customers:** 10+ demo customers
- **Reviews:** 20+ product reviews

### Demo Categories
- Coffee Beans
- Espresso Drinks
- Cold Brew
- Pastries & Snacks
- Merchandise
- Gift Sets

### Demo Products
- Ethiopian Yirgacheffe
- Colombian Supremo
- Sumatran Dark Roast
- Espresso Blend
- Cold Brew Concentrate
- And many more...

### Demo Orders
- Various order statuses (PENDING, PROCESSING, SHIPPED, DELIVERED)
- Different payment methods (CREDIT_CARD, COD)
- Sample customer information

## 🎨 Features

### Customer Features
- ✅ Product browsing with filters (category, price, search)
- ✅ Shopping cart with quantity management
- ✅ Wishlist functionality
- ✅ Product reviews and ratings
- ✅ Order placement and tracking
- ✅ Customer account management
- ✅ Order history

### Seller Features
- ✅ Store overview dashboard with statistics
- ✅ Order management (view, filter, update status)
- ✅ Product management (CRUD operations)
- ✅ Category management
- ✅ Customer management and order history
- ✅ Review management
- ✅ Billing and payment tracking
- ✅ Store settings and customization

### Admin Features
- ✅ Platform overview dashboard
- ✅ Store management
- ✅ Platform statistics
- ✅ Quick access to seller dashboards

## 🏗️ Architecture (Demo Version)

### Data Storage
- **Demo Data:** Static data in `lib/demo-data.ts`
- **Client Storage:** Browser localStorage for:
  - Shopping cart
  - Wishlist
  - Customer sessions
  - Orders
  - Reviews
  - Billing information

### No Database Required
- All functionality works without MySQL
- No Prisma setup needed
- No environment variables required for demo
- Perfect for showcasing and testing

## 📁 Project Structure

```
├── app/
│   ├── (public-store)/          # Public store pages
│   │   ├── [storeSlug]/         # Store-specific routes
│   │   ├── cart/                # Shopping cart
│   │   ├── wishlist/            # Wishlist
│   │   ├── checkout/            # Checkout flow
│   │   ├── products/            # Product listings
│   │   └── account/             # Customer account
│   ├── seller/                  # Seller dashboard
│   │   └── [storeSlug]/        # Store-specific seller routes
│   ├── dashboard/               # Admin dashboard
│   ├── login/                   # Admin login
│   └── api/                     # API routes (bypassed in demo)
├── components/
│   ├── ui/                      # shadcn/ui components
│   └── [feature-components]     # Feature-specific components
├── lib/
│   ├── demo-data.ts             # Static demo data
│   ├── demo-services/           # Client-side demo services
│   │   ├── client-cart.ts      # Cart operations
│   │   ├── client-wishlist.ts  # Wishlist operations
│   │   ├── client-orders.ts    # Order operations
│   │   ├── client-reviews.ts   # Review operations
│   │   ├── client-billing.ts   # Billing operations
│   │   └── unified-storage.ts  # localStorage management
│   └── utils/                   # Helper functions
└── components/
    └── [sync-components]        # Cart/wishlist sync components
```

## 🔄 How Demo Data Works

### Static Demo Data
- Products, categories, customers, orders, and reviews are defined in `lib/demo-data.ts`
- This data is always available and never changes

### Dynamic Client Data
- New orders created during checkout are stored in localStorage
- Cart and wishlist items persist in localStorage
- New reviews are stored in localStorage
- Billing information is stored in localStorage

### Data Persistence
- All client-side data persists across page refreshes
- Data is store-specific (separate for each store slug)
- Session-based storage ensures data isolation

## 🎯 Usage Guide

### For Customers

1. **Browse Products**
   - Visit the homepage or products page
   - Use filters to find specific products
   - Click on products to view details

2. **Add to Cart**
   - Click "Add to Cart" on any product
   - View cart from header icon
   - Update quantities or remove items

3. **Create Order**
   - Go to cart and click "Checkout"
   - Fill in shipping information
   - Complete order (payment is simulated)

4. **View Orders**
   - Login to customer account (any email/password)
   - Go to "My Orders" to see order history

### For Sellers

1. **Access Seller Dashboard**
   - Go to `/seller/login`
   - Enter any email/password
   - You'll be redirected to the seller dashboard

2. **Manage Orders**
   - View all orders in the Orders section
   - Click on an order to view details
   - Update order status and payment status

3. **Manage Products**
   - View all products in the Products section
   - Add new products or edit existing ones
   - Manage product categories

4. **View Analytics**
   - Check the Overview page for store statistics
   - View customer information
   - Track reviews and ratings

### For Admins

1. **Access Admin Dashboard**
   - Go to `/login`
   - Enter any email/password
   - You'll be redirected to the admin dashboard

2. **View Platform Overview**
   - See all stores in the platform
   - View platform-level statistics
   - Access individual store management

3. **Manage Stores**
   - View all stores in the Stores section
   - Access seller dashboards directly
   - View store details

## 🔐 Authentication (Demo Mode)

All authentication is **mocked** for demo purposes:

- **Customer Login:** Any email/password works
- **Seller Login:** Any email/password works
- **Admin Login:** Any email/password works

Sessions are stored in cookies and localStorage. No real authentication or password verification occurs in demo mode.

## 💳 Payment Simulation

- All payments are **simulated**
- No real payment processing
- Orders are created successfully regardless of payment method
- Payment status can be updated manually in seller dashboard

## 🎨 Customization

The demo store can be customized by editing `lib/demo-data.ts`:

- Store information (name, logo, colors)
- Products and categories
- Customer data
- Order samples
- Review samples

## 🚧 Production Setup (Optional)

If you want to convert this to a production version with a real database:

1. Set up MySQL database
2. Configure environment variables
3. Run Prisma migrations
4. Update services to use database instead of demo data
5. Implement real authentication

See the original setup instructions below for database configuration.

---

## 📋 Original Setup Instructions (For Production)

### Prerequisites

- Node.js 18+ 
- MySQL 8.0+ (optional, not needed for demo)
- npm or yarn

### Environment Variables (Optional for Demo)

Create a `.env` file in the root directory (only needed for production):

```env
# Main Database (SaaS Platform)
DATABASE_URL_MAIN="mysql://user:password@localhost:3306/saas_main_db"

# Tenant Database URL Template
DATABASE_URL_TENANT="mysql://user:password@localhost:3306/{db_name}"

# MySQL Root Credentials
MYSQL_ROOT_USER="root"
MYSQL_ROOT_PASSWORD="your_root_password"
MYSQL_HOST="localhost"
MYSQL_PORT="3306"

# Next.js
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_MAIN_DOMAIN="braintisa.com"

# Session Secret
SESSION_SECRET="your-secret-key-here"
```

### Database Setup (Production Only)

```bash
# Connect to MySQL and create the main database
mysql -u root -p
CREATE DATABASE saas_main_db;

# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push
```

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues or questions, please open an issue on the repository.

---

**Note:** This is a demo version designed for showcasing functionality. For production use, implement proper authentication, database connections, and security measures.
