import {
  Search,
  X,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useWishlist } from "../lib/useWishlist";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function Products() {
  const wishProps = useWishlist();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const submittedQuery = searchParams.get("keyword") || "";
  const [query, setQuery] = useState(submittedQuery);
  const category = searchParams.get("categoryId") || "";
  const page = Math.max(0, parseInt(searchParams.get("page"), 10) || 0);
  const [retry, setRetry] = useState(0);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const [productData, categoryData] = await Promise.all([
          api.getProducts({
            keyword: submittedQuery,
            categoryId: category,
            page,
            size: 12,
          }),
          api.getCategories(),
        ]);
        if (!current) return;
        setProducts(productData.content || []);
        setMeta(productData);
        setCategories(categoryData || []);
      } catch (loadError) {
        if (!current) return;
        setError(
          loadError.message === "Failed to fetch"
            ? "Couldn’t connect to the marketplace. Please try again."
            : loadError.message || "Unable to load listings.",
        );
      } finally {
        if (current) setLoading(false);
      }
    }

    load();
    return () => {
      current = false;
    };
  }, [submittedQuery, category, page, retry]);
  useEffect(() => setQuery(submittedQuery), [submittedQuery]);
  function changeFilters({
    keyword = submittedQuery,
    categoryId = category,
    page = 0,
  }) {
    const next = new URLSearchParams();
    if (keyword) next.set("keyword", keyword);
    if (categoryId) next.set("categoryId", categoryId);
    if (page) next.set("page", String(page));
    setSearchParams(next);
  }
  function submitSearch(event) {
    event.preventDefault();
    changeFilters({ keyword: query.trim() });
  }
  function clearSearch() {
    setQuery("");
    changeFilters({ keyword: "" });
  }
  function setPage(page) {
    changeFilters({ page });
    window.scrollTo(0, 0);
  }
  return (
    <div className="products container-page py-10 sm:py-14">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
            Marketplace
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Explore listings
          </h1>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Search by name, condition or budget.
          </p>
        </div>
        <form onSubmit={submitSearch} className="searchbox">
          <Search size={18} className="shrink-0 text-[var(--muted)]" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search listings"
            placeholder="Try “headphones under ₹2,000”"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#a39bac]"
          />
          {query && (
            <button
              type="button"
              onClick={clearSearch}
              className="grid h-8 w-8 place-items-center text-[var(--muted)]"
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
          <button type="submit" className="btn-primary ">
            Search
          </button>
        </form>
      </div>

      <div className="filters flex flex-wrap gap-2">
        <button
          onClick={() => {
            changeFilters({ categoryId: "" });
          }}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${!category ? "bg-[var(--accent)] text-[#140914]" : "border border-[var(--border)] text-[var(--muted)]"}`}
        >
          All items
        </button>
        {categories.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              changeFilters({ categoryId: String(item.id) });
            }}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold ${String(category) === String(item.id) ? "bg-[var(--accent)] text-[#140914]" : "border border-[var(--border)] text-[var(--muted)]"}`}
          >
            {item.name}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading listings..." />
      ) : error ? (
        <div className="mt-8 rounded-[16px] border border-[rgba(251,113,133,.22)] bg-[rgba(251,113,133,.04)] py-16 text-center">
          <p className="font-bold text-[#fda4af]">{error}</p>
          <button
            onClick={() => setRetry((value) => value + 1)}
            className="btn-secondary mt-5"
          >
            Retry
          </button>
        </div>
      ) : products.length ? (
        <>
          <div className="mb-5 flex items-center justify-between text-xs font-semibold text-[var(--muted)]">
            <span>{meta.totalElements ?? products.length} listings</span>
            <span className="hidden items-center gap-2 sm:flex">
              <SlidersHorizontal size={14} /> Newest first
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                {...wishProps(product.id)}
              />
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                disabled={!page}
                onClick={() => setPage(page - 1)}
                className="btn-secondary !px-3 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>
              <span className="text-sm font-bold text-[var(--muted)]">
                Page {page + 1} of {meta.totalPages}
              </span>
              <button
                disabled={page + 1 >= meta.totalPages}
                onClick={() => setPage(page + 1)}
                className="btn-secondary !px-3 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="mt-8 rounded-[16px] border border-dashed border-[var(--border)] py-20 text-center">
          <b>No listings found</b>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Try another search or category.
          </p>
          <button
            onClick={() => {
              setQuery("");
              setSearchParams({});
            }}
            className="btn-secondary mt-5"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
