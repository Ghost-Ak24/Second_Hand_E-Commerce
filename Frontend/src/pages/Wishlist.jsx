import { useEffect, useState } from "react";
import { Heart, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const ids = await api.getWishlist();
      const items = await Promise.all(
        ids.map((id) => api.getProduct(id).catch(() => null)),
      );
      setProducts(items.filter(Boolean));
    } catch (loadError) {
      setError(loadError.message || "Unable to load wishlist.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);
  if (loading) return <Loader />;

  return (
    <div className="wishlist container-page py-10 sm:py-14">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
        Saved for later
      </p>
      <div className="row-title mt-2">
        <h1>Wishlist</h1>
        <Link to="/products">
          Explore <ArrowRight size={16} />
        </Link>
      </div>
      {error ? (
        <div className="mt-8 rounded-[16px] border border-[rgba(251,113,133,.22)] py-16 text-center">
          <p className="text-[#fda4af]">{error}</p>
          <button onClick={load} className="btn-secondary mt-5">
            Retry
          </button>
        </div>
      ) : products.length ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              wished
              onWishChange={load}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-[18px] border border-dashed border-[var(--border)] py-20 text-center">
          <Heart className="mx-auto text-[var(--muted)]" size={38} />
          <h2 className="mt-5 text-xl font-bold">Your wishlist is empty</h2>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Save items you want to revisit.
          </p>
          <Link to="/products" className="btn-primary mt-6">
            Explore listings <ArrowRight size={16} />
          </Link>
        </div>
      )}
    </div>
  );
}
