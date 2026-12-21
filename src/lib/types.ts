export type Role = "user" | "seller" | "admin";

export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type Condition = "New" | "Like New" | "Used" | "Refurbished";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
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

export interface Order {
  id: string;
  listingTitle: string;
  listingImage: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: "paid" | "pending" | "refunded";
  date: string;
  sellerName: string;
  buyerName: string;
}

export interface Review {
  id: string;
  orderId: string;
  listingTitle: string;
  reviewerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface SellerApplication {
  id: string;
  userName: string;
  email: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  submittedAt: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "active" | "suspended";
  joinedAt: string;
  orders: number;
}
