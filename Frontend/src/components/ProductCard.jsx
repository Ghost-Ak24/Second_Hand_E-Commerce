import { ImageOff, Heart, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function ProductCard({
  product,
  wished = false,
  wishLoading = false,
  onWishChange,
}) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const img = product.imageUrls?.[0];

  async function toggle(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!user) return;
    setBusy(true);
    try {
      if (wished) await api.removeWishlist(product.id);
      else await api.addWishlist(product.id);

      onWishChange?.(!wished);
    } catch (error) {
      alert(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="listing surface card-hover">
      <div className="photo">
        {img && !imageFailed ? (
          <img
            loading="lazy"
            alt={product.title}
            src={img}
            onError={() => setImageFailed(true)}
          />
        ) : (
          <ImageOff />
        )}
        {user && (
          <button
            className="icon-button"
            disabled={busy || wishLoading}
            onClick={toggle}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={wished}
          >
            <Heart size={18} fill={wished ? "currentColor" : "none"} />
          </button>
        )}
        {product.status && product.status !== "AVAILABLE" && (
          <b>{product.status}</b>
        )}
      </div>
      <div className="listing-body">
        <div className="flex justify-between gap-2 text-xs text-[var(--muted)]">
          <span className="truncate">
            {product.categoryName || "Uncategorized"}
          </span>
          <span className="truncate capitalize">
            {product.productCondition?.replaceAll("_", " ").toLowerCase()}
          </span>
        </div>
        <h3 className="truncate">
          <Link to={"/products/" + product.id}>{product.title}</Link>
        </h3>
        <div className="flex items-center justify-between">
          <strong>₹{Number(product.price).toLocaleString("en-IN")}</strong>
          <ArrowUpRight size={20} />
        </div>
      </div>
    </article>
  );
}
