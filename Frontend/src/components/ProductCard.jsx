import { Heart, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function ProductCard({ product, wished = false, onWishChange }) {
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
    <Link to={`/products/${product.id}`} className="card-hover image-zoom group overflow-hidden rounded-[16px] border border-[var(--border)] bg-[var(--surface)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#0d1311]">
        {img && !imageFailed ? (
          <img src={img} alt={product.title} loading="lazy" onError={() => setImageFailed(true)} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-xs font-bold uppercase tracking-[0.18em] text-[var(--muted)]">No image</div>
        )}
        {user && (
          <button
            disabled={busy}
            onClick={toggle}
            className={`icon-button absolute right-3 top-3 z-10 ${wished ? "border-[rgba(251,113,133,.35)] text-[#fb7185]" : "text-[var(--muted)]"}`}
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={17} fill={wished ? "currentColor" : "none"} />
          </button>
        )}
        {product.status && product.status !== "AVAILABLE" && (
          <span className="absolute bottom-3 left-3 rounded-full border border-[var(--border)] bg-[#090d0c]/85 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[var(--text)]">
            {product.status}
          </span>
        )}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="line-clamp-1 text-[15px] font-bold">{product.title}</h3>
          <ArrowUpRight size={16} className="shrink-0 text-[var(--muted)] transition group-hover:text-[var(--mint)]" />
        </div>
        <p className="mt-2 text-xl font-black tracking-tight text-[var(--mint)]">
          ₹{Number(product.price).toLocaleString("en-IN")}
        </p>
        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[var(--border)] pt-3 text-[11px] font-semibold text-[var(--muted)]">
          <span className="truncate">{product.categoryName || "Uncategorized"}</span>
          <span className="truncate">{product.productCondition?.replaceAll("_", " ")}</span>
        </div>
      </div>
    </Link>
  );
}
