import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Pencil,
  Trash2,
  ShieldCheck,
  Clock,
  CheckCircle,
  Star,
} from "lucide-react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [reviewError, setReviewError] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);
  const [failedImages, setFailedImages] = useState([]);
  const [wished, setWished] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    setProduct(null);
    setError("");
    setSelectedImage(0);
    setFailedImages([]);
    api
      .getProduct(id)
      .then((data) => {
        if (current) setProduct(data);
      })
      .catch((err) => {
        if (current) setError(err.message || "Unable to load product");
      });
    return () => {
      current = false;
    };
  }, [id]);

  useEffect(() => {
    // Reviews and wishlist require authentication. Neither should block the listing.
    setReviews(null);
    setReviewError(false);
    setWished(false);
    if (!user) return;
    let current = true;
    api
      .getReviews(id)
      .then((data) => {
        if (current) setReviews(data || []);
      })
      .catch(() => {
        if (current) setReviewError(true);
      });
    setWishBusy(true);
    api
      .getWishlist()
      .then((ids) => {
        if (current) setWished(ids.includes(Number(id)));
      })
      .catch(() => {
        if (current) setError("Couldn’t check your wishlist.");
      })
      .finally(() => {
        if (current) setWishBusy(false);
      });
    return () => {
      current = false;
    };
  }, [id, user]);

  async function toggleWishlist() {
    if (!user) {
      navigate("/login", { state: { from: "/products/" + id } });
      return;
    }
    try {
      setWishBusy(true);
      setError("");
      if (wished) {
        await api.removeWishlist(product.id);
        setWished(false);
      } else {
        await api.addWishlist(product.id);
        setWished(true);
      }
    } catch (wishError) {
      setError(wishError.message);
    } finally {
      setWishBusy(false);
    }
  }

  async function buy() {
    if (!user) {
      navigate("/login", { state: { from: "/products/" + id } });
      return;
    }
    if (!window.confirm(`Send a purchase request for "${product.title}"?`))
      return;
    try {
      setBusy(true);
      setError("");
      await api.purchase(product.id);
      setProduct((current) => ({ ...current, status: "RESERVED" }));
      alert("Purchase request sent to the seller.");
    } catch (buyError) {
      setError(buyError.message || "Unable to send purchase request");
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct() {
    if (!window.confirm("Delete this listing?")) return;
    try {
      await api.deleteProduct(product.id);
      navigate("/products");
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  if (!product) {
    if (error)
      return (
        <div className="productdetails container-page py-20 text-center">
          <p className="text-[#fda4af]">{error}</p>
          <Link to="/products" className="btn-secondary mt-5">
            Back to products
          </Link>
        </div>
      );
    return <Loader />;
  }

  const owner = user?.userId === product.sellerId;
  const status = product.status || "AVAILABLE";
  const statusClass =
    status === "AVAILABLE"
      ? "text-[var(--accent)]"
      : status === "RESERVED"
        ? "text-[var(--warning)]"
        : "text-[var(--muted)]";

  return (
    <div className="productdetails container-page py-8 sm:py-12">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={16} /> Back to marketplace
      </Link>
      <div className="mt-7 grid gap-8 lg:grid-cols-[1.08fr_.92fr]">
        <div>
          <div className="surface overflow-hidden rounded-[18px]">
            <div className="aspect-[4/3] bg-[#0e0c14]">
              {product.imageUrls?.length &&
              !failedImages.includes(selectedImage) ? (
                <img
                  key={selectedImage}
                  onError={() =>
                    setFailedImages((prev) => [...prev, selectedImage])
                  }
                  src={product.imageUrls[selectedImage]}
                  alt={product.title}
                  className="h-full w-full object-contain transition-opacity"
                />
              ) : (
                <div className="grid h-full place-items-center text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">
                  No image
                </div>
              )}
            </div>
          </div>
          {product.imageUrls?.length > 1 && (
            <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto">
              {product.imageUrls.map((url, index) => (
                <button
                  key={url}
                  onClick={() => setSelectedImage(index)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-[10px] border-2 ${selectedImage === index ? "border-[var(--accent)]" : "border-transparent"}`}
                >
                  <img
                    src={url}
                    alt={`${product.title} ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="surface purchase">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              {product.categoryName && (
                <span className="rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--muted)]">
                  {product.categoryName}
                </span>
              )}
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-black ${statusClass}`}
              >
                {status === "AVAILABLE" ? (
                  <CheckCircle size={14} />
                ) : (
                  <Clock size={14} />
                )}{" "}
                {status}
              </span>
            </div>
            {user && (
              <button
                onClick={toggleWishlist}
                disabled={wishBusy}
                className={`icon-button ${wished ? "text-[#fb7185]" : "text-[var(--muted)]"}`}
                aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
              >
                <Heart size={18} fill={wished ? "currentColor" : "none"} />
              </button>
            )}
          </div>
          <h1 className="mt-5 text-4xl font-black leading-tight tracking-tight sm:text-5xl">
            {product.title}
          </h1>
          <p className="mt-4 text-3xl font-black text-[var(--accent)]">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </p>
          {product.productCondition && (
            <p className="mt-4 text-sm font-bold text-[var(--muted)]">
              Condition · {product.productCondition.replaceAll("_", " ")}
            </p>
          )}
          <p className="mt-6 whitespace-pre-line text-[15px] leading-7 text-[var(--muted)]">
            {product.description}
          </p>

          <div className="mt-7 flex items-center gap-3 border-y border-[var(--border)] py-5">
            <div className="grid h-11 w-11 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface)] font-black text-[var(--accent)]">
              {product.sellerName?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Listed by</p>
              <b className="text-sm">{product.sellerName}</b>
            </div>
            <ShieldCheck className="ml-auto text-[var(--accent)]" size={20} />
          </div>
          {error && (
            <p className="mt-5 rounded-[12px] border border-[rgba(251,113,133,.22)] p-3 text-sm text-[#fda4af]">
              {error}
            </p>
          )}

          {owner ? (
            <div className="mt-7 flex gap-3">
              <Link
                to={`/sell?edit=${product.id}`}
                className="btn-secondary flex-1"
              >
                <Pencil size={16} /> Edit listing
              </Link>
              <button
                onClick={removeProduct}
                className="btn-danger !px-4"
                aria-label="Delete listing"
              >
                <Trash2 size={17} />
              </button>
            </div>
          ) : (
            <div className="mt-7">
              <button
                disabled={busy || status !== "AVAILABLE"}
                onClick={buy}
                className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busy
                  ? "Sending request..."
                  : status === "RESERVED"
                    ? "Item reserved"
                    : status === "SOLD"
                      ? "Item sold"
                      : "Request to buy"}
              </button>
              {status === "RESERVED" && (
                <div className="mt-4 rounded-[12px] border border-[rgba(251,191,36,.18)] bg-[rgba(251,191,36,.05)] p-4 text-sm text-[#fde68a]">
                  This item is reserved while the seller reviews a purchase
                  request.
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <section className="surface mt-8 p-6">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
              Buyer feedback
            </p>
            <h2 className="mt-2 text-2xl font-black">Reviews</h2>
          </div>
          {user && reviews && (
            <span className="text-sm text-[var(--muted)]">
              {reviews.length} reviews
            </span>
          )}
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {!user ? (
            <p className="text-sm text-[var(--muted)]">
              <Link
                className="text-[var(--accent)] font-bold"
                to="/login"
                state={{ from: "/products/" + id }}
              >
                Log in
              </Link>{" "}
              to read buyer reviews.
            </p>
          ) : reviewError ? (
            <p role="alert">Reviews are unavailable right now.</p>
          ) : !reviews ? (
            <p role="status">Loading reviews…</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No reviews yet.</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="surface rounded-[14px] p-5">
                <div className="flex justify-between">
                  <b>{review.reviewerName}</b>
                  <span className="text-xs text-[var(--muted)]">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-2 flex">
                  {[1, 2, 3, 4, 5].map((number) => (
                    <Star
                      key={number}
                      size={14}
                      className="text-[var(--warning)]"
                      fill={number <= review.rating ? "currentColor" : "none"}
                    />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {review.comment}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
