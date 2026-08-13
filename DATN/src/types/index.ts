export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'SUPERADMIN' | 'ADMIN' | 'EDITOR' | 'CUSTOMER';
  isVerified?: boolean;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  isActive?: boolean;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  country?: string;
  description?: string;
  isActive?: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  brandId: string;
  brandName?: string;
  price: number;
  salePrice?: number | null;
  isNew?: boolean;
  isSale?: boolean;
  isBest?: boolean;
  description: string;
  specifications?: string;
  rating: number;
  reviewCount: number;
  primaryImage: string;
  images?: string[];
  stock?: number;
  createdAt?: string;
}

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment: string;
  userName: string;
  userAvatar?: string;
  isApproved?: boolean;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productPrice: number;
  originalPrice?: number;
  productImage: string;
  size: string;
  color: string;
  quantity: number;
  maxStock?: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  productImage: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  status: 'PENDING' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  paymentMethod: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  notes?: string;
  items?: OrderItem[];
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  link?: string;
  buttonText?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  image: string;
  categoryId: string;
  categoryName?: string;
  author: string;
  viewCount: number;
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  usageLimit?: number;
  usedCount?: number;
  endDate?: string;
  isActive?: boolean;
}

export interface Setting {
  siteName: string;
  logo: string;
  favicon: string;
  theme: string;
  currency: string;
  email: string;
  phone: string;
  address: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  showNewProducts?: boolean;
  showBestSellers?: boolean;
  showSaleProducts?: boolean;
  showNews?: boolean;
}

export interface DashboardStats {
  totalProducts: number;
  totalCategories: number;
  totalBrands: number;
  totalOrders: number;
  totalCustomers: number;
  revenue: number;
  pendingOrders: number;
  processingOrders: number;
  deliveredOrders: number;
}
