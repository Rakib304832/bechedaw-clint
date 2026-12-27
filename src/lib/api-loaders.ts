/** Typed loaders that call `/api/v1/*` and adapt the responses for the UI. */

import {
  adaptAdminUser,
  adaptCategory,
  adaptListing,
  adaptNotification,
  adaptOrder,
  adaptPayment,
  adaptReview,
  adaptSellerApplication,
  type RawCategory,
  type RawListing,
  type RawNotification,
  type RawOrder,
  type RawPayment,
  type RawReview,
  type RawSellerApplication,
  type RawUser,
} from "./adapters";
import { apiFetch, queryString, type Paginated } from "./api";
import type { AdminUser, AppNotification, Category, Listing, Order, Payment, Review, SellerApplication } from "./types";

export interface ListingQuery {
  search?: string;
  categoryId?: string;
  sellerId?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  condition?: string;
  location?: string;
  isFeatured?: boolean;
  status?: string;
  sort?: string;
  page?: number;
  limit?: number;
}

function asSignal(value: unknown): AbortSignal | undefined {
  return value && typeof value === "object" && "aborted" in (value as object)
    ? (value as AbortSignal)
    : undefined;
}

export async function loadCategories(): Promise<Category[]> {
  const raw = await apiFetch<RawCategory[]>("/api/v1/categories");
  return raw.map(adaptCategory);
}

export async function loadListings(
  query: ListingQuery = {},
  signal?: AbortSignal
): Promise<Paginated<Listing>> {
  const qs = queryString({
    search: query.search,
    categoryId: query.categoryId,
    minPrice: query.minPrice,
    maxPrice: query.maxPrice,
    condition: query.condition,
    location: query.location,
    isFeatured: query.isFeatured,
    status: query.status,
    sort: query.sort,
    page: query.page,
    limit: query.limit,
  });
  const data = await apiFetch<Paginated<RawListing>>(`/api/v1/listings${qs}`, { signal });
  return { items: (data.items || []).map(adaptListing), pagination: data.pagination };
}

export async function loadListing(id: string): Promise<Listing | null> {
  try {
    const raw = await apiFetch<RawListing>(`/api/v1/listings/${encodeURIComponent(id)}`);
    return adaptListing(raw);
  } catch {
    return null;
  }
}

export async function loadMyListings(
  queryOrSignal: ListingQuery | AbortSignal = {},
  maybeSignal?: AbortSignal
): Promise<Paginated<Listing>> {
  const signal = asSignal(queryOrSignal) || maybeSignal;
  const query = asSignal(queryOrSignal) ? {} : (queryOrSignal as ListingQuery);
  const qs = queryString({ status: query.status, sort: query.sort, page: query.page, limit: query.limit });
  const data = await apiFetch<Paginated<RawListing>>(`/api/v1/listings/mine${qs}`, { signal });
  return { items: (data.items || []).map(adaptListing), pagination: data.pagination };
}

export async function loadAdminListings(
  query: ListingQuery = {},
  signal?: AbortSignal
): Promise<Paginated<Listing>> {
  const qs = queryString({
    status: query.status,
    search: query.search,
    sort: query.sort,
    page: query.page,
    limit: query.limit,
  });
  const data = await apiFetch<Paginated<RawListing>>(`/api/v1/listings/admin/all${qs}`, { signal });
  return { items: (data.items || []).map(adaptListing), pagination: data.pagination };
}

export async function loadPendingListings(signal?: AbortSignal): Promise<Listing[]> {
  // Legacy helper kept for compatibility; admin listings page uses loadAdminListings.
  const data = await loadAdminListings({ status: "pending", limit: 50 }, signal);
  return data.items;
}

export interface OrderQuery {
  status?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
  [key: string]: string | number | boolean | undefined;
}

export async function loadMyOrders(queryOrSignal: OrderQuery | AbortSignal = {}, maybeSignal?: AbortSignal): Promise<Paginated<Order>> {
  const signal = asSignal(queryOrSignal) || maybeSignal;
  const query = asSignal(queryOrSignal) ? {} : (queryOrSignal as OrderQuery);
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawOrder>>(`/api/v1/orders/mine${qs}`, { signal });
  return { items: (data.items || []).map(adaptOrder), pagination: data.pagination };
}

export async function loadSellerOrders(queryOrSignal: OrderQuery | AbortSignal = {}, maybeSignal?: AbortSignal): Promise<Paginated<Order>> {
  const signal = asSignal(queryOrSignal) || maybeSignal;
  const query = asSignal(queryOrSignal) ? {} : (queryOrSignal as OrderQuery);
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawOrder>>(`/api/v1/orders/seller${qs}`, { signal });
  return { items: (data.items || []).map(adaptOrder), pagination: data.pagination };
}

export async function loadAdminOrders(queryOrSignal: OrderQuery | AbortSignal = {}, maybeSignal?: AbortSignal): Promise<Paginated<Order>> {
  const signal = asSignal(queryOrSignal) || maybeSignal;
  const query = asSignal(queryOrSignal) ? {} : (queryOrSignal as OrderQuery);
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawOrder>>(`/api/v1/orders/admin/all${qs}`, { signal });
  return { items: (data.items || []).map(adaptOrder), pagination: data.pagination };
}

export async function loadOrder(id: string, signal?: AbortSignal): Promise<Order | null> {
  try {
    const raw = await apiFetch<RawOrder>(`/api/v1/orders/${encodeURIComponent(id)}`, { signal });
    return adaptOrder(raw);
  } catch {
    return null;
  }
}

export async function loadMyReviews(signal?: AbortSignal): Promise<Review[]> {
  const data = await apiFetch<Paginated<RawReview>>("/api/v1/reviews/mine", { signal });
  return (data.items || []).map(adaptReview);
}

export async function loadListingReviews(listingId: string, signal?: AbortSignal): Promise<Review[]> {
  const data = await apiFetch<Paginated<RawReview>>(`/api/v1/reviews/listing/${encodeURIComponent(listingId)}`, { signal });
  return (data.items || []).map(adaptReview);
}

export async function loadAdminUsers(
  queryOrSignal: { search?: string; role?: string; page?: number; limit?: number } | AbortSignal = {},
  maybeSignal?: AbortSignal
): Promise<Paginated<AdminUser>> {
  const signal = asSignal(queryOrSignal) || maybeSignal;
  const query = asSignal(queryOrSignal) ? {} : (queryOrSignal as { search?: string; role?: string; page?: number; limit?: number });
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawUser> | RawUser[]>(`/api/v1/users${qs}`, { signal });
  const items = Array.isArray(data) ? data : data.items || [];
  const pagination = Array.isArray(data)
    ? { total: items.length, page: 1, limit: items.length || 20, totalPages: 1, hasNext: false, hasPrev: false }
    : data.pagination;
  return { items: items.map(adaptAdminUser), pagination };
}

export async function loadSellerApplications(signal?: AbortSignal): Promise<SellerApplication[]> {
  const data = await apiFetch<Paginated<RawSellerApplication> | RawSellerApplication[]>("/api/v1/seller-applications", { signal });
  const items = Array.isArray(data) ? data : data.items || [];
  return items.map(adaptSellerApplication);
}

export async function loadMySellerApplication(): Promise<RawSellerApplication | null> {
  try {
    return await apiFetch<RawSellerApplication>("/api/v1/seller-applications/mine");
  } catch {
    return null;
  }
}

export interface AdminOverview {
  users: Record<string, number>;
  sellers: Record<string, number>;
  listings: Record<string, number>;
  orders: Record<string, number>;
  revenue: { totalRevenue: number; paidOrders: number };
  sellerApplications: Record<string, number>;
  topSellers?: { sellerId: string; name?: string; businessName?: string; revenue: number; orders: number }[];
  topCategories: { categoryId?: string; name: string; count: number }[];
  recentOrders: { _id: string; amount: number; status: string; paymentStatus?: string; createdAt: string }[];
  monthlyListingTrend: { _id: string; count: number }[];
  monthlyOrderTrend: { _id: string; count: number }[];
  monthlySellerApplicationTrend?: { _id: string; count: number }[];
}

export interface SellerOverview {
  listings: Record<string, number>;
  orders: Record<string, number>;
  revenue: { totalRevenue: number; paidOrders: number };
  reviews: { averageRating: number; count: number };
  monthlyRevenue: { _id: string; revenue: number; orders: number }[];
}

export interface UserOverview {
  totalOrders: number;
  totalSpent: number;
  wishlistCount: number;
  recentOrders: RawOrder[];
  recentReviews: RawReview[];
}

export const loadAdminOverview = (signal?: AbortSignal) =>
  apiFetch<AdminOverview>("/api/v1/analytics/admin/overview", { signal });

export const loadSellerOverview = (signal?: AbortSignal) =>
  apiFetch<SellerOverview>("/api/v1/analytics/seller/overview", { signal });

export const loadUserOverview = (signal?: AbortSignal) =>
  apiFetch<UserOverview>("/api/v1/analytics/user/overview", { signal });

export async function askAi(question: string, listingId?: string): Promise<string> {
  const data = await apiFetch<{ answer: string }>("/api/v1/ai/ask", {
    method: "POST",
    body: { question, ...(listingId ? { listingId } : {}) },
  });
  return data.answer;
}

export async function loadMyPayments(query: { status?: string; page?: number; limit?: number } = {}, signal?: AbortSignal): Promise<Paginated<Payment>> {
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawPayment>>(`/api/v1/payments/mine${qs}`, { signal });
  return { items: (data.items || []).map(adaptPayment), pagination: data.pagination };
}

export async function loadSellerPayments(query: { status?: string; page?: number; limit?: number } = {}, signal?: AbortSignal): Promise<Paginated<Payment>> {
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawPayment>>(`/api/v1/payments/seller${qs}`, { signal });
  return { items: (data.items || []).map(adaptPayment), pagination: data.pagination };
}

export async function loadAdminPayments(query: { status?: string; page?: number; limit?: number } = {}, signal?: AbortSignal): Promise<Paginated<Payment>> {
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawPayment>>(`/api/v1/payments/admin/all${qs}`, { signal });
  return { items: (data.items || []).map(adaptPayment), pagination: data.pagination };
}

export async function loadNotifications(query: { page?: number; limit?: number } = {}, signal?: AbortSignal): Promise<{ items: AppNotification[]; unreadCount: number; pagination: Paginated<RawNotification>["pagination"] }> {
  const qs = queryString(query);
  const data = await apiFetch<Paginated<RawNotification> & { unreadCount?: number }>(`/api/v1/notifications${qs}`, { signal });
  return { items: (data.items || []).map(adaptNotification), unreadCount: data.unreadCount ?? 0, pagination: data.pagination };
}

export async function loadWishlist(signal?: AbortSignal): Promise<Listing[]> {
  // Contract: GET /users/me/wishlist -> { items: Listing[] } (not a bare array).
  const data = await apiFetch<{ items?: RawListing[] } | RawListing[]>(`/api/v1/users/me/wishlist`, { signal });
  const items = Array.isArray(data) ? data : data.items || [];
  return items.map(adaptListing);
}

export async function loadMyProfile(signal?: AbortSignal): Promise<RawUser> {
  return apiFetch<RawUser>("/api/v1/users/me/profile", { signal });
}
