/** Adapters from raw Express/MongoDB API payloads to the client view models. */

import { categoryImage, listingImage } from "./format";
import type {
  AdminUser,
  AppNotification,
  Category,
  Condition,
  ConditionRaw,
  Listing,
  ListingStatus,
  Order,
  Payment,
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
  buyerId?: RawRef;
  sellerId?: RawRef;
}

export type RawId = string | RawRef | null | undefined;

export interface RawCategory {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  image?: string;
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
  shippingAddress?: {
    fullName?: string;
    phone?: string;
    addressLine?: string;
    city?: string;
    postalCode?: string;
    country?: string;
  };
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
  nidOrDocument?: string;
  status?: string;
  createdAt?: string;
}

export interface RawUser {
  _id: string;
  name?: string;
  email?: string;
  role?: "user" | "seller" | "admin";
  isBanned?: boolean;
  emailVerified?: boolean;
  phone?: string;
  address?: string;
  image?: string;
  businessName?: string;
  businessDescription?: string;
  sellerStatus?: "pending" | "approved" | "rejected";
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

export function adaptConditionRaw(value?: string): ConditionRaw {
  const v = (value || "").toLowerCase();
  if (v === "new" || v === "like-new" || v === "used" || v === "refurbished") return v;
  if (v === "like new") return "like-new";
  return "used";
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
    slug: raw.slug || raw.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
    description: raw.description || "",
    image: raw.image || categoryImage(raw.name),
    isActive: raw.isActive !== false,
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
    conditionRaw: adaptConditionRaw(raw.condition),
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
  const payment = (raw.paymentStatus || "pending").toLowerCase() as Order["paymentStatus"];
  return {
    id: raw._id,
    listingId: refId(raw.listingId),
    listingTitle: listing?.title || "Marketplace item",
    listingImage: listingImage(listing?.images, ""),
    amount: raw.amount || listing?.price || 0,
    status: (raw.status || "pending") as Order["status"],
    paymentStatus: ["paid", "pending", "failed", "refunded", "unpaid"].includes(payment) ? payment : "pending",
    date: raw.createdAt || "",
    sellerName: refName(raw.sellerId, "Bechedaw Seller"),
    buyerName: refName(raw.buyerId, "Buyer"),
    buyerEmail: typeof raw.buyerId === "object" ? raw.buyerId?.email : undefined,
    sellerId: refId(raw.sellerId),
    buyerId: refId(raw.buyerId),
    shippingAddress: raw.shippingAddress,
  };
}

export function adaptReview(raw: RawReview): Review {
  const reviewer = refName(raw.reviewerId, "Buyer");
  return {
    id: raw._id,
    orderId: refId(raw.orderId),
    listingId: refId(raw.listingId),
    listingTitle: refName(raw.listingId, "Marketplace purchase"),
    reviewerName: reviewer,
    buyerName: reviewer,
    sellerName: refName(raw.sellerId, "Seller"),
    rating: raw.rating,
    comment: raw.comment || "",
    date: raw.createdAt || "",
    createdAt: raw.createdAt || "",
  };
}

export function adaptSellerApplication(raw: RawSellerApplication): SellerApplication {
  return {
    id: raw._id,
    userId: refId(raw.userId),
    userName: refName(raw.userId, "Applicant"),
    email: typeof raw.userId === "object" ? raw.userId?.email || "" : "",
    businessName: raw.businessName || "Unnamed business",
    businessDescription: raw.businessDescription || "",
    nidOrDocument: raw.nidOrDocument || "",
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
    sellerStatus: raw.sellerStatus,
    emailVerified: raw.emailVerified,
    phone: raw.phone,
    address: raw.address,
    image: raw.image,
    businessName: raw.businessName,
    businessDescription: raw.businessDescription,
    status: raw.isBanned ? "suspended" : "active",
    joinedAt: raw.createdAt || "",
    orders: raw.totalOrders ?? 0,
  };
}

export interface RawPayment {
  _id: string;
  buyerName?: string;
  sellerName?: string;
  orderId?: string | RawRef;
  transactionId?: string;
  amount: number;
  currency?: string;
  method?: string;
  provider?: string;
  status?: string;
  createdAt?: string;
  paidAt?: string;
}

export function adaptPayment(raw: RawPayment): Payment {
  const method = (raw.method || raw.provider || "stripe") as Payment["method"];
  const order = raw.orderId && typeof raw.orderId === "object" ? raw.orderId : null;
  return {
    id: raw._id,
    orderId: refId(raw.orderId),
    buyerName: raw.buyerName || refName(order?.buyerId, ""),
    sellerName: raw.sellerName || refName(order?.sellerId, ""),
    transactionId: raw.transactionId || "",
    amount: raw.amount || 0,
    currency: raw.currency || "BDT",
    method,
    provider: raw.provider || raw.method || "stripe",
    status: (raw.status as Payment["status"]) || "pending",
    createdAt: raw.createdAt || "",
    paidAt: raw.paidAt,
  };
}

export interface RawNotification {
  _id: string;
  title?: string;
  message?: string;
  body?: string;
  type?: string;
  isRead?: boolean;
  entityId?: string;
  createdAt?: string;
}

export function adaptNotification(raw: RawNotification): AppNotification {
  const type = raw.type || "system";
  const entityId = raw.entityId;
  let href: string | undefined;
  if (type === "order" && entityId) href = `/dashboard/user/orders/${entityId}`;
  if (type === "listing" && entityId) href = `/listings/${entityId}`;
  if (type === "review") href = "/dashboard/user/reviews";
  return {
    id: raw._id,
    title: raw.title || "Notification",
    body: raw.message || raw.body || "",
    type,
    isRead: !!raw.isRead,
    entityId,
    createdAt: raw.createdAt || "",
    href,
  };
}
