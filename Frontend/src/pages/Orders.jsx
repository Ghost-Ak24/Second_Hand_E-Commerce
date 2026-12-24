import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  Mail,
  Star,
  XCircle,
  ShoppingBag,
  Package,
} from "lucide-react";
import { api } from "../lib/api";
import Loader from "../components/Loader";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [sellingOrders, setSellingOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("purchases");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [review, setReview] = useState({ rating: 5, comment: "" });

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");
      const [buyerOrders, sellerOrders] = await Promise.all([
        api.myOrders(),
        api.sellingOrders(),
      ]);
      setOrders(buyerOrders || []);
      setSellingOrders(sellerOrders || []);
    } catch (loadError) {
      setError(loadError.message || "Unable to load orders");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function acceptOrder(orderId) {
    if (!window.confirm("Accept this buyer's purchase request?")) return;
    try {
      setActionLoading(orderId);
      await api.acceptOrder(orderId);
      await loadOrders();
    } catch (actionError) {
      setError(actionError.message || "Unable to accept order");
    } finally {
      setActionLoading(null);
    }
  }

  async function rejectOrder(orderId) {
    if (!window.confirm("Reject this buyer's purchase request?")) return;
    try {
      setActionLoading(orderId);
      await api.rejectOrder(orderId);
      await loadOrders();
    } catch (actionError) {
      setError(actionError.message || "Unable to reject order");
    } finally {
      setActionLoading(null);
    }
  }

  async function submitReview(event) {
    event.preventDefault();
    if (!selectedOrder || submitting) return;
    setSubmitting(true);
    setReviewError("");
    try {
      await api.createReview({
        orderId: selectedOrder.id,
        rating: Number(review.rating),
        comment: review.comment,
      });
      setSelectedOrder(null);
      setReview({ rating: 5, comment: "" });
    } catch (reviewError) {
      setReviewError(
        reviewError.message === "Something went wrong"
          ? "The server couldn’t save your review. Your draft is still here."
          : reviewError.message || "Unable to submit review",
      );
    } finally {
      setSubmitting(false);
    }
  }

  function StatusBadge({ status }) {
    const styles =
      status === "PENDING"
        ? "border-[rgba(251,191,36,.18)] bg-[rgba(251,191,36,.06)] text-[#fde68a]"
        : status === "ACCEPTED"
          ? "border-[rgba(255,78,165,.18)] bg-[rgba(255,78,165,.06)] text-[var(--accent)]"
          : "border-[rgba(251,113,133,.18)] bg-[rgba(251,113,133,.06)] text-[#fda4af]";
    const Icon =
      status === "PENDING"
        ? Clock3
        : status === "ACCEPTED"
          ? CheckCircle2
          : XCircle;
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-black ${styles}`}
      >
        <Icon size={14} /> {status}
      </span>
    );
  }

  if (loading) return <Loader />;

  return (
    <div className="orders container-page py-10 sm:py-14">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
        Your activity
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">Orders</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Manage purchases and selling requests.
      </p>
      {error && (
        <div className="mt-5 rounded-[12px] border border-[rgba(251,113,133,.22)] bg-[rgba(251,113,133,.05)] p-3 text-sm text-[#fda4af]">
          {error}
        </div>
      )}

      <div className="tabs">
        <button
          onClick={() => setActiveTab("purchases")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-[9px] px-4 py-3 text-sm font-bold ${activeTab === "purchases" ? "selected" : "text-[var(--muted)]"}`}
        >
          <ShoppingBag size={16} /> Purchases
        </button>
        <button
          onClick={() => setActiveTab("selling")}
          className={`flex flex-1 items-center justify-center gap-2 rounded-[9px] px-4 py-3 text-sm font-bold ${activeTab === "selling" ? "selected" : "text-[var(--muted)]"}`}
        >
          <Package size={16} /> Selling
        </button>
      </div>

      {activeTab === "purchases" && (
        <section className="mt-6">
          {orders.length === 0 ? (
            <EmptyState
              Icon={ShoppingBag}
              title="No purchases yet"
              copy="Items you request to buy will appear here."
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {orders.map((order) => (
                <article key={order.id} className="surface rounded-[16px] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[var(--muted)]">
                        Order #{order.id}
                      </p>
                      <h2 className="mt-1 text-lg font-black">
                        {order.productTitle}
                      </h2>
                      <p className="mt-1 font-bold text-[var(--accent)]">
                        ₹{Number(order.amount).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="mt-5 rounded-[12px] border border-[var(--border)] p-4">
                    <p className="text-xs text-[var(--muted)]">Seller</p>
                    <b className="mt-1 block">{order.sellerName || "Seller"}</b>
                    {order.status === "PENDING" && (
                      <p className="mt-2 text-sm text-[var(--muted)]">
                        Waiting for the seller to accept or reject.
                      </p>
                    )}
                    {order.status === "REJECTED" && (
                      <p className="mt-2 text-sm text-[#fda4af]">
                        The seller rejected this request.
                      </p>
                    )}
                    {order.status === "ACCEPTED" && order.sellerEmail && (
                      <a
                        href={`mailto:${order.sellerEmail}`}
                        className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[var(--accent)]"
                      >
                        <Mail size={15} /> Contact seller
                      </a>
                    )}
                  </div>
                  {order.status === "ACCEPTED" && (
                    <button
                      onClick={() => {
                        setReview({ rating: 5, comment: "" });
                        setReviewError("");
                        setSelectedOrder(order);
                      }}
                      className="btn-secondary mt-4"
                    >
                      <Star size={15} /> Write review
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === "selling" && (
        <section className="mt-6">
          {sellingOrders.length === 0 ? (
            <EmptyState
              Icon={Package}
              title="No selling requests"
              copy="Purchase requests for your products will appear here."
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {sellingOrders.map((order) => (
                <article key={order.id} className="surface rounded-[16px] p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-[var(--muted)]">
                        Request #{order.id}
                      </p>
                      <h2 className="mt-1 text-lg font-black">
                        {order.productTitle}
                      </h2>
                      <p className="mt-1 font-bold text-[var(--accent)]">
                        ₹{Number(order.amount).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="mt-5 rounded-[12px] border border-[var(--border)] p-4">
                    <p className="text-xs text-[var(--muted)]">Buyer</p>
                    <b className="mt-1 block">{order.buyerName || "Buyer"}</b>
                    {order.buyerEmail && (
                      <a
                        href={`mailto:${order.buyerEmail}`}
                        className="mt-2 inline-flex items-center gap-2 text-sm text-[var(--accent)]"
                      >
                        <Mail size={14} /> {order.buyerEmail}
                      </a>
                    )}
                  </div>
                  {order.status === "PENDING" && (
                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      <button
                        disabled={actionLoading === order.id}
                        onClick={() => acceptOrder(order.id)}
                        className="btn-primary flex-1"
                      >
                        Accept buyer
                      </button>
                      <button
                        disabled={actionLoading === order.id}
                        onClick={() => rejectOrder(order.id)}
                        className="btn-danger flex-1"
                      >
                        Reject request
                      </button>
                    </div>
                  )}
                  {order.status === "ACCEPTED" && (
                    <p className="mt-4 text-sm text-[var(--accent)]">
                      This item has been marked as sold.
                    </p>
                  )}
                  {order.status === "REJECTED" && (
                    <p className="mt-4 text-sm text-[var(--muted)]">
                      This request was rejected. The product is available again.
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedOrder && (
        <div
          className="fixed inset-0 z-[70] grid overflow-y-auto place-items-center bg-black/70 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={submitReview}
            className="surface w-full max-w-md rounded-[16px] p-6 shadow-2xl"
          >
            <h2 className="text-xl font-black">
              Review {selectedOrder.productTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Share your experience with this purchase.
            </p>
            <label className="mt-5 block">
              <span className="label">Rating</span>
              <select
                className="field"
                value={review.rating}
                onChange={(event) =>
                  setReview({ ...review, rating: event.target.value })
                }
              >
                {[5, 4, 3, 2, 1].map((number) => (
                  <option key={number} value={number}>
                    {number} Star{number !== 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="label">Comment</span>
              <textarea
                required
                rows="4"
                className="field"
                maxLength={2000}
                value={review.comment}
                onChange={(event) =>
                  setReview({ ...review, comment: event.target.value })
                }
                placeholder="Your experience..."
              />
            </label>
            {reviewError && (
              <p className="mt-4 text-[var(--danger)]" role="alert">
                {reviewError}
              </p>
            )}
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setSelectedOrder(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                disabled={submitting}
                type="submit"
                className="btn-primary flex-1"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function EmptyState({ Icon, title, copy }) {
  return (
    <div className="mt-2 rounded-[16px] border border-dashed border-[var(--border)] py-20 text-center">
      <Icon className="mx-auto text-[var(--muted)]" size={38} />
      <b className="mt-5 block">{title}</b>
      <p className="mt-2 text-sm text-[var(--muted)]">{copy}</p>
    </div>
  );
}
