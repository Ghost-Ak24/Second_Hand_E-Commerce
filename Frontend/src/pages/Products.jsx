import { Search, X, SlidersHorizontal, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function Products() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wish, setWish] = useState([]);
  const [query, setQuery] = useState(searchParams.get("keyword") || "");
  const [submittedQuery, setSubmittedQuery] = useState(searchParams.get("keyword") || "");
  const [category, setCategory] = useState(searchParams.get("categoryId") || "");
  const [page, setPage] = useState(0);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [productData, categoryData] = await Promise.all([
        api.getProducts({ keyword: submittedQuery, categoryId: category, page, size: 12 }),
        api.getCategories(),
      ]);
      setProducts(productData.content || []);
      setMeta(productData);
      setCategories(categoryData || []);
      if (user) {
        try { setWish(await api.getWishlist()); } catch { setWish([]); }
      }
    } catch (loadError) {
      setError(loadError.message || "Unable to load listings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [page, category, user, submittedQuery]);

  function submitSearch(event) {
    event.preventDefault();
    setPage(0);
    setSubmittedQuery(query.trim());
    const next = new URLSearchParams(searchParams);
    if (query.trim()) next.set("keyword", query.trim()); else next.delete("keyword");
    setSearchParams(next);
  }

  function clearSearch() {
    setQuery("");
    setSubmittedQuery("");
    setPage(0);
  }

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">Marketplace</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">Find your next useful thing.</h1>
          <p className="mt-3 text-sm text-[var(--muted)]">Real listings, clear conditions, no noise.</p>
        </div>
        <form onSubmit={submitSearch} className="flex w-full max-w-xl items-center gap-2 rounded-[13px] border border-[var(--border)] bg-[var(--surface)] px-3 py-2">
          <Search size={18} className="shrink-0 text-[var(--muted)]" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “headphones under ₹2,000”" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#75817c]" />
          {query && <button type="button" onClick={clearSearch} className="grid h-8 w-8 place-items-center text-[var(--muted)]" aria-label="Clear search"><X size={16} /></button>}
          <button type="submit" className="btn-primary !rounded-[9px] !px-4 !py-2">Search</button>
        </form>
      </div>

      <div className="no-scrollbar mt-7 flex gap-2 overflow-x-auto pb-2">
        <button onClick={() => { setCategory(""); setPage(0); }} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${!category ? "bg-[var(--mint)] text-[#07100c]" : "border border-[var(--border)] text-[var(--muted)]"}`}>All items</button>
        {categories.map((item) => (
          <button key={item.id} onClick={() => { setCategory(String(item.id)); setPage(0); }} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${String(category) === String(item.id) ? "bg-[var(--mint)] text-[#07100c]" : "border border-[var(--border)] text-[var(--muted)]"}`}>{item.name}</button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading listings..." />
      ) : error ? (
        <div className="mt-8 rounded-[16px] border border-[rgba(251,113,133,.22)] bg-[rgba(251,113,133,.04)] py-16 text-center">
          <p className="font-bold text-[#fda4af]">{error}</p>
          <button onClick={load} className="btn-secondary mt-5">Retry</button>
        </div>
      ) : products.length ? (
        <>
          <div className="mb-5 flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>{meta.totalElements ?? products.length} listings</span>
            <span className="hidden items-center gap-2 sm:flex"><SlidersHorizontal size={14} /> Newest first</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} wished={wish.includes(product.id)} onWishChange={(value) => setWish((current) => value ? [...current, product.id] : current.filter((id) => id !== product.id))} />
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button disabled={!page} onClick={() => setPage(page - 1)} className="btn-secondary !px-3 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Previous page"><ChevronLeft size={17} /></button>
              <span className="text-sm font-bold text-[var(--muted)]">Page {page + 1} of {meta.totalPages}</span>
              <button disabled={page + 1 >= meta.totalPages} onClick={() => setPage(page + 1)} className="btn-secondary !px-3 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Next page"><ChevronRight size={17} /></button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 rounded-[16px] border border-dashed border-[var(--border)] py-20 text-center">
          <b>No listings found</b>
          <p className="mt-2 text-sm text-[var(--muted)]">Try another search or category.</p>
          <button onClick={() => { clearSearch(); setCategory(""); }} className="btn-secondary mt-5">Clear filters</button>
        </div>
      )}
    </div>
  );
}
