"use client";

import { useMemo, useState } from "react";
import { Star, MessageSquare, Plus, X, CheckCircle2, TrendingUp } from "lucide-react";
import { ErrorState, LoadingState } from "@/components/ui/api-state";
import { PageHeader, Stars } from "@/components/dashboard/ui";
import { loadMyOrders, loadMyReviews } from "@/lib/api-loaders";
import { apiFetch } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useApiResource } from "@/lib/use-api-resource";

export default function UserReviewsPage() {
  const reviewsResource = useApiResource((signal) => loadMyReviews(signal), []);
  const ordersResource = useApiResource((signal) => loadMyOrders({}, signal), []);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [orderId, setOrderId] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const reviews = useMemo(() => reviewsResource.data || [], [reviewsResource.data]);
  const eligibleOrders = useMemo(
    () => (ordersResource.data?.items || []).filter((o) => o.status === "delivered"),
    [ordersResource.data]
  );

  const average = useMemo(() => {
    if (reviews.length === 0) return 0;
    return Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length) * 10) / 10;
  }, [reviews]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!orderId) {
      setError("Choose a delivered order to review.");
      return;
    }
    setBusy(true);
    try {
      await apiFetch("/api/v1/reviews", {
        method: "POST",
        body: { orderId, rating, comment: comment.trim() },
      });
      setOpen(false);
      setSubmitted(true);
      setComment("");
      setRating(5);
      setOrderId("");
      reviewsResource.reload();
      ordersResource.reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to submit your review.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My reviews"
        description="Feedback you've shared with the Bechedaw community."
        action={{ href: "/dashboard/user/orders", label: "Orders to review" }}
      />

      <div className="grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Reviews given</p>
          <p className="mt-2 text-3xl font-bold text-slate-900">{reviews.length}</p>
          <p className="mt-2 text-xs text-slate-500">Helping other buyers decide</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Your average rating</p>
          <div className="mt-2 flex items-center gap-2">
            <p className="text-3xl font-bold text-slate-900">{average}</p>
            <Star className="h-6 w-6 fill-amber-400 text-amber-400" />
          </div>
          <p className="mt-2 flex items-center gap-1 text-xs text-emerald-600">
            <TrendingUp className="h-3.5 w-3.5" /> Fair and helpful feedback
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-sm font-semibold text-emerald-900">Share your experience</p>
          <p className="mt-2 text-xs leading-5 text-emerald-800">
            Reviews are tied to delivered orders and help build a trusted marketplace.
          </p>
          <button
            onClick={() => { setSubmitted(false); setError(""); setOpen(true); }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> Write a review
          </button>
        </div>
      </div>

      {submitted && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm text-emerald-800">
          <CheckCircle2 className="h-5 w-5 flex-none text-emerald-600" />
          <span>Your review was submitted to the Bechedaw API.</span>
          <button onClick={() => setSubmitted(false)} className="ml-auto rounded-lg p-1 hover:bg-emerald-100" aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {reviewsResource.loading && <div className="mt-8"><LoadingState label="Loading your reviews..." /></div>}
      {reviewsResource.error && (
        <div className="mt-8"><ErrorState message={reviewsResource.error} onRetry={reviewsResource.reload} /></div>
      )}

      <div className="mt-8 space-y-4">
        {!reviewsResource.loading && !reviewsResource.error && reviews.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
            <MessageSquare className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-4 text-lg font-semibold text-slate-900">No reviews yet</p>
            <p className="mt-2 text-sm text-slate-600">Once you receive a delivered order, you can share your feedback here.</p>
          </div>
        )}
        {reviews.map((review) => (
          <div key={review.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-slate-900">{review.listingTitle}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {review.orderId} Â· {formatDate(review.date)}
                </p>
              </div>
              <Stars rating={review.rating} />
            </div>
            {review.comment && <p className="mt-4 text-sm leading-6 text-slate-600">{review.comment}</p>}
            <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-slate-100 font-bold text-slate-600">
                {review.reviewerName.charAt(0)}
              </span>
              Reviewed by {review.reviewerName}
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h2 className="font-semibold text-slate-900">Write a review</h2>
                <p className="mt-0.5 text-xs text-slate-500">Tied to a delivered order on Bechedaw</p>
              </div>
              <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submit} className="space-y-5 p-6">
              <div>
                <p className="text-sm font-medium text-slate-800">Your rating</p>
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setRating(n)}
                      className="rounded-lg p-1 transition hover:scale-110"
                      aria-label={`${n} stars`}
                    >
                      <Star className={`h-8 w-8 ${n <= rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-order" className="block text-sm font-medium text-slate-800">Delivered order *</label>
                <select
                  id="review-order"
                  value={orderId}
                  onChange={(e) => setOrderId(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Select a delivered order</option>
                  {eligibleOrders.map((o) => (
                    <option key={o.id} value={o.id}>{o.listingTitle} Â· {o.id}</option>
                  ))}
                </select>
                {eligibleOrders.length === 0 && (
                  <p className="mt-1.5 text-xs text-slate-500">You don&apos;t have any delivered orders to review yet.</p>
                )}
              </div>
              <div>
                <label htmlFor="review-comment" className="block text-sm font-medium text-slate-800">Your feedback</label>
                <textarea
                  id="review-comment"
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="What did you like? Was the item as described?"
                  className="mt-2 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
              {error && <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
              <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setOpen(false)} className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                  Cancel
                </button>
                <button type="submit" disabled={busy || eligibleOrders.length === 0} className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50">
                  <MessageSquare className="h-4 w-4" /> {busy ? "Submitting..." : "Submit review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


