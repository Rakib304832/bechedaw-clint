/** Adapters from raw Express/MongoDB API payloads to the client view models. */

import { categoryImage, listingImage } from "./format";
import type {
  AdminUser,
  Category,
  Condition,
  Listing,
  ListingStatus,
  Order,
  Review,
  SellerApplication,
} from "./types";

export interface RawRef {
  _id?: string;
  name?: string;
  title?: string;
  email?: string;
  businessName?: string;
  images?: string[];
  price?: number;
  amount?: number;
  status?: string;
}

export type RawId = string | RawRef | null | undefined;

export interface RawCategory {
  _id: string;
  name: string;
  description?: string;
  isActive?: boolean;
  listingCount?: number;
}

export interface RawListing {
  _id: string;
  title: string;
  description?: string;
  price: number;
  originalPrice?: number;
  categoryId?: RawRef;
  sellerId?: RawRef;
  images?: string[];
  condition?: string;
  location?: string;
  status?: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
}

export interface RawOrder {
  _id: string;
  listingId?: RawRef;
  sellerId?: RawRef;
  buyerId?: RawRef;
  amount: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
  shippingAddress?: { city?: string };
}

export interface RawReview {
  _id: string;
  orderId?: RawRef;
  listingId?: RawRef;
  reviewerId?: RawRef;
  sellerId?: RawRef;
  rating: number;
  comment?: string;
  createdAt?: string;
}

export interface RawSellerApplication {
  _id: string;
  userId?: RawRef;
  businessName?: string;
  businessDescription?: string;
  status?: string;
  createdAt?: string;
}

export interface RawUser {
  _id: string;
  name?: string;
  email?: string;
  role?: "user" | "seller" | "admin";
  isBanned?: boolean;
  createdAt?: string;
  totalOrders?: number;
}

function refId(ref: RawId): string {
  if (!ref) return "";
  return typeof ref === "string" ? ref : ref._id || "";
}

function refName(ref: RawId, fallback = ""): string {
  if (!ref || typeof ref === "string") return fallback;
  return ref.name || ref.businessName || fallback;
}

const conditionLabels: Record<string, Condition> = {
  new: "New",
  "like-new": "Like New",
  "like new": "Like New",
  used: "Used",
  refurbished: "Refurbished",
};

export function adaptCondition(value?: string): Condition {
  return conditionLabels[(value || "").toLowerCase()] ?? "Used";
}

export function adaptListingStatus(value?: string): ListingStatus {
  const status = (value || "approved").toLowerCase();
  if (status === "active") return "approved";
  if (status === "pending" || status === "rejected" || status === "sold") {
    return status;
  }
  return "approved";
}

export function adaptCategory(raw: RawCategory): Category {
  return {
    id: raw._id,
    name: raw.name,
    description: raw.description || "",
    image: categoryImage(raw.name),
    count: raw.listingCount ?? 0,
  };
}

export function adaptListing(raw: RawListing): Listing {
  const category = refName(raw.categoryId, "Marketplace");
  const images = (raw.images || []).filter(Boolean);
  return {
    id: raw._id,
    title: raw.title,
    description: raw.description || "",
    price: raw.price,
    originalPrice: raw.originalPrice,
    category,
    categoryId: refId(raw.categoryId),
    condition: adaptCondition(raw.condition),
    location: raw.location || "Bangladesh",
    sellerName: refName(raw.sellerId, "Bechedaw Seller"),
    sellerRating: 0,
    sellerVerified: true,
    images: images.length > 0 ? images : [listingImage(undefined, category)],
    status: adaptListingStatus(raw.status),
    isFeatured: !!raw.isFeatured,
    views: raw.views || 0,
    postedAt: raw.createdAt || "",
  };
}

export function adaptOrder(raw: RawOrder): Order {
  const listing = raw.listingId && typeof raw.listingId === "object" ? raw.listingId : null;
  const payment = (raw.paymentStatus || "pending").toLowerCase();
  return {
    id: raw._id,
    listingTitle: listing?.title || "Marketplace item",
    listingImage: listingImage(listing?.images, ""),
    amount: raw.amount || listing?.price || 0,
    status: (raw.status || "pending") as Order["status"],
    paymentStatus:
      payment === "paid" || payment === "refunded" ? payment : "pending",
    date: raw.createdAt || "",
    sellerName: refName(raw.sellerId, "Bechedaw Seller"),
    buyerName: refName(raw.buyerId, "Buyer"),
  };
}

export function adaptReview(raw: RawReview): Review {
  return {
    id: raw._id,
    orderId: refId(raw.orderId),
    listingTitle: refName(raw.listingId, "Marketplace purchase"),
    reviewerName: refName(raw.reviewerId, "Buyer"),
    rating: raw.rating,
    comment: raw.comment || "",
    date: raw.createdAt || "",
  };
}

export function adaptSellerApplication(raw: RawSellerApplication): SellerApplication {
  return {
    id: raw._id,
    userName: refName(raw.userId, "Applicant"),
    email: typeof raw.userId === "object" ? raw.userId?.email || "" : "",
    businessName: raw.businessName || "Unnamed business",
    businessDescription: raw.businessDescription || "",
    status: (raw.status || "pending") as SellerApplication["status"],
    submittedAt: raw.createdAt || "",
  };
}

export function adaptAdminUser(raw: RawUser): AdminUser {
  return {
    id: raw._id,
    name: raw.name || "Unnamed user",
    email: raw.email || "",
    role: raw.role || "user",
    status: raw.isBanned ? "suspended" : "active",
    joinedAt: raw.createdAt || "",
    orders: raw.totalOrders ?? 0,
  };
}
