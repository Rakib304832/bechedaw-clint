/** Typed loaders that call `/api/v1/*` and adapt the responses for the UI. */

import {
  adaptAdminUser,
  adaptCategory,
  adaptListing,
  adaptOrder,
  adaptReview,
  adaptSellerApplication,
  type RawCategory,
  type RawListing,
  type RawOrder,
  type RawReview,
  type RawSellerApplication,
  type RawUser,
} from "./adapters";
import { apiFetch, queryString, type Paginated } from "./api";
import type { Category, Listing, Order, Review, SellerApplication, AdminUser } from "./types";

export interface ListingQuery {
  search?: string;
  categoryId?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  condition?: string;
  location?: string;
  isFeatured?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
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
    sort: query.sort,
    page: query.page,
    limit: query.limit,
  });
  const data = await apiFetch<Paginated<RawListing>>(`/api/v1/listings${qs}`, {
    signal,
  });
  return {
    items: (data.items || []).map(adaptListing),
    pagination: data.pagination,
  };
}

export async function loadListing(id: string): Promise<Listing | null> {
  try {
    const raw = await apiFetch<RawListing>(`/api/v1/listings/${encodeURIComponent(id)}`);
    return adaptListing(raw);
  } catch {
    return null;
  }
}

export async function loadMyListings(signal?: AbortSignal): Promise<Listing[]> {
  const data = await apiFetch<Paginated<RawListing>>("/api/v1/listings/mine", {
    signal,
  });
  return (data.items || []).map(adaptListing);
}

export async function loadPendingListings(signal?: AbortSignal): Promise<Listing[]> {
  const data = await apiFetch<RawListing[] | Paginated<RawListing>>(
    "/api/v1/listings/admin/pending",
    { signal }
  );
  const items = Array.isArray(data) ? data : data.items || [];
  return items.map(adaptListing);
}

export async function loadMyOrders(signal?: AbortSignal): Promise<Order[]> {
  const data = await apiFetch<Paginated<RawOrder>>("/api/v1/orders/mine", { signal });
  return (data.items || []).map(adaptOrder);
}

export async function loadSellerOrders(signal?: AbortSignal): Promise<Order[]> {
  const data = await apiFetch<Paginated<RawOrder>>("/api/v1/orders/seller", { signal });
  return (data.items || []).map(adaptOrder);
}

export async function loadAdminOrders(signal?: AbortSignal): Promise<Order[]> {
  const data = await apiFetch<Paginated<RawOrder>>("/api/v1/orders/admin/all", { signal });
  return (data.items || []).map(adaptOrder);
}

export async function loadMyReviews(signal?: AbortSignal): Promise<Review[]> {
  const data = await apiFetch<Paginated<RawReview>>("/api/v1/reviews/mine", { signal });
  return (data.items || []).map(adaptReview);
}

export async function loadAdminUsers(signal?: AbortSignal): Promise<AdminUser[]> {
  const data = await apiFetch<Paginated<RawUser> | RawUser[]>("/api/v1/users", {
    signal,
  });
  const items = Array.isArray(data) ? data : data.items || [];
  return items.map(adaptAdminUser);
}

export async function loadSellerApplications(
  signal?: AbortSignal
): Promise<SellerApplication[]> {
  const data = await apiFetch<Paginated<RawSellerApplication> | RawSellerApplication[]>(
    "/api/v1/seller-applications",
    { signal }
  );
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
  users: { user: number; seller: number; admin: number };
  sellers: { pending: number; approved: number };
  listings: { approved: number; sold: number };
  orders: { delivered: number };
  revenue: { totalRevenue: number; paidOrders: number };
  sellerApplications: { rejected: number; approved: number };
  topCategories: { name: string; count: number }[];
  recentOrders: { _id: string; amount: number; status: string; createdAt: string }[];
  monthlyListingTrend: { _id: string; count: number }[];
  monthlyOrderTrend: { _id: string; count: number }[];
}

export interface SellerOverview {
  listings: { approved: number; pending?: number; rejected?: number; sold?: number };
  orders: Record<string, number>;
  revenue: { totalRevenue: number; paidOrders: number };
  reviews: { averageRating: number; count: number };
  monthlyRevenue: { _id: string; total: number }[];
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

export async function askAi(question: string): Promise<string> {
  const data = await apiFetch<{ answer: string }>("/api/v1/ai/ask", {
    method: "POST",
    body: { question },
  });
  return data.answer;
}
