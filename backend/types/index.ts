export type Gender = 'boys' | 'girls';

export type SubcategoryType = 
  | 'all'
  | 'trousers'
  | 'shorts'
  | 'tshirts'
  | 'sportswear'
  | 'hoodies'
  | 'dresses'
  | 'skirts'
  | 'ethnic';

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedBuyer: boolean;
  helpfulCount: number;
  unhelpfulCount?: number;
  images?: string[];
  sizeBought?: string;
  fitFeedback?: 'Runs small' | 'True to size' | 'Runs large';
}

export interface ProductSpecItem {
  label: string;
  value: string;
}

export interface ProductSpecSection {
  title: string;
  items: ProductSpecItem[];
}

export interface ProductColor {
  name: string;
  hex: string;
  image?: string;
}

export interface Product {
  id: string;
  title: string;
  brand?: string;
  category: Gender;
  subcategory?: string;
  genderLabel: 'Boys' | 'Girls';
  price: number;
  originalPrice: number;
  sizes: string[];
  tag: string;
  rating: number;
  reviewsCount: number;
  status?: 'active' | 'draft' | 'disabled' | 'archived';
  image: string;
  images?: string[];
  description: string;
  longDescription?: string;
  highlights?: string[];
  specs?: ProductSpecSection[];
  colors?: ProductColor[];
  reviews?: ProductReview[];
  ratingsBreakdown?: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
  featureRatings?: {
    name: string;
    score: number;
  }[];
  fabric?: string;
  gsm?: number;
  sku?: string;
  inStock?: boolean;
  stockCount?: number;
  salesPackage?: string;
  packOf?: string;
  idealFor?: string;
  fit?: string;
  neck?: string;
  sleeve?: string;
  pattern?: string;
  closure?: string;
  fabricComposition?: string;
  fabricWeight?: string;
  preWashCondition?: string;
  fabricCare?: string;
  countryOfOrigin?: string;
  manufacturer?: string;
  packer?: string;
  netQuantity?: string;
  customerCare?: string;
}

export interface CartItem {
  id: string; // product id
  title: string;
  price: number;
  image: string;
  size: string;
  qty: number;
  color?: string;
}

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AuthUser {
  username: string;
  name?: string;
  role: 'admin' | 'user';
  email?: string;
  phoneNumber?: string;
  isLoggedIn: boolean;
  loginTime?: string;
}

export type PaymentMethod = 'upi' | 'card' | 'cod';

export interface PlacedOrder {
  orderId: string;
  items: CartItem[];
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  orderDate: string;
  carrier: string;
  dispatchHub: string;
}

/* ==========================================================
   PARTNER HUB / VENDOR MANAGEMENT TYPES
   ========================================================== */

export type ProductStatus = 'active' | 'draft' | 'disabled' | 'archived';

export interface VendorProduct extends Product {
  sku: string;
  costPrice: number;
  fabric: string;
  gsm: number; // e.g. 180, 220, 240
  stockTotal: number;
  sizeStock: Record<string, number>; // e.g. { '2-3Y': 45, '4-5Y': 60, ... }
  status: ProductStatus;
  unitsSold: number;
  batchNumber: string;
  createdAt: string;
}

export type OrderFulfillmentStatus = 'pending' | 'in_transit' | 'delivered' | 'returned';

export interface VendorOrderItem {
  productId: string;
  title: string;
  sku: string;
  size: string;
  qty: number;
  price: number;
  fabric: string;
  image: string;
}

export interface VendorOrder {
  id: string; // e.g. #XP-89410
  date: string;
  time: string;
  customerName: string;
  city: string;
  state: string;
  phone: string;
  address: string;
  pincode: string;
  items: VendorOrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderFulfillmentStatus;
  shippingCarrier: string; // e.g. BlueDart Express Air
  trackingNumber: string;
  labelGenerated: boolean;
  packageWeight: string; // e.g. 0.45 kg
  dispatchHub: string;
}

export interface PayoutRecord {
  id: string;
  payoutDate: string;
  cyclePeriod: string;
  grossAmount: number;
  platformFee: number; // 8%
  gstOnFee: number; // 18% of platform fee
  tds: number; // 1%
  netSettled: number;
  status: 'completed' | 'processing' | 'scheduled';
  utrNumber: string;
}

export interface VendorNotification {
  id: string;
  title: string;
  message: string;
  type: 'stock' | 'order' | 'payout' | 'quality';
  timestamp: string;
  read: boolean;
  actionUrl?: string;
}

export type PartnerNavTab = 
  | 'overview' 
  | 'products' 
  | 'orders' 
  | 'analytics' 
  | 'settlement' 
  | 'settings';

export type DateRangeOption = 
  | '7days' 
  | '30days' 
  | 'quarter' 
  | 'ytd';
