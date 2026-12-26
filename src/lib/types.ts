export type Role = "user" | "seller" | "admin";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type Condition = "New" | "Like New" | "Used" | "Refurbished";
export type ConditionRaw = "new" | "like-new" | "used" | "refurbished";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  isActive: boolean;
  count: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categoryId: string;
  condition: Condition;
  conditionRaw: ConditionRaw;
  location: string;
  sellerName: string;
  sellerRating: number;
  sellerVerified: boolean;
  images: string[];
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  postedAt: string;
}

export interface ShippingAddress {
  fullName?: string;
  phone?: string;
  addressLine?: string;
  city?: string;
  postalCode?: string;
  country?: string;
}

export interface Order {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: "paid" | "pending" | "failed" | "refunded" | "unpaid";
  date: string;
  sellerName: string;
  buyerName: string;
  buyerEmail?: string;
  sellerId?: string;
  buyerId?: string;
  shippingAddress?: ShippingAddress;
}

export interface Review {
  id: string;
  orderId: string;
  listingId: string;
  listingTitle: string;
  reviewerName: string;
  buyerName: string;
  sellerName: string;
  rating: number;
  comment: string;
  date: string;
  createdAt: string;
}

export interface SellerApplication {
  id: string;
  userId: string;
  userName: string;
  email: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  sellerStatus?: "pending" | "approved" | "rejected";
  emailVerified?: boolean;
  phone?: string;
  address?: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
  status: "active" | "suspended";
  joinedAt: string;
  orders: number;
}

export interface Payment {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: "stripe" | "sslcommerz" | string;
  provider: string;
  status: "pending" | "paid" | "failed" | "refunded" | "initiated" | "cancelled";
  buyerName?: string;
  sellerName?: string;
  createdAt: string;
  paidAt?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: string;
  isRead: boolean;
  entityId?: string;
  createdAt: string;
  href?: string;
}
