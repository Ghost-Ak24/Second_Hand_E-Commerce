import { Search, X, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

export default function Products() {
  const { user } = useAuth();
  const [ps, setPs] = useState([]);
  const [cs, setCs] = useState([]);
  const [wish, setWish] = useState([]);
  const [q, setQ] = useState("");
  const [submittedQ, setSubmittedQ] = useState("");
  const [cat, setCat] = useState("");
  const [page, setPage] = useState(0);
  const [meta, setMeta] = useState({});
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    try {
      const [p, c] = await Promise.all([
        api.getProducts({
          keyword: submittedQ,
          categoryId: cat,
          page,
          size: 12,
        }),
        api.getCategories(),
      ]);
      setPs(p.content || []);
      setMeta(p);
      setCs(c || []);
      if (user) {
        try {
          setWish(await api.getWishlist());
        } catch {
          setWish([]);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [page, cat, user, submittedQ]);

  function submitSearch(event) {
    if (event.key !== "Enter") return;
    setPage(0);
    setSubmittedQ(q.trim());
  }

  function clearSearch() {
    setQ("");
    setPage(0);
    setSubmittedQ("");
  }

  return (
    <div className="container-page py-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-bold text-indigo-600">Marketplace</p>
          <h1 className="mt-1 text-3xl font-black sm:text-4xl">
            Find your next useful thing.
          </h1>
          <p className="mt-2 text-slate-500">
            Affordable pre-owned items, all in one place.
          </p>
        </div>
        <div className="flex w-full max-w-xl items-center gap-2 rounded-2xl border bg-white px-4 py-3">
          <Search size={19} className="text-slate-400" />
          <input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            onKeyDown={submitSearch}
            placeholder="Search calculators, books, headphones..."
            className="w-full outline-none"
          />
          {q && (
            <button onClick={clearSearch}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="my-7 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          onClick={() => {
            setCat("");
            setPage(0);
          }}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
            !cat ? "bg-slate-900 text-white" : "bg-white ring-1 ring-slate-200"
          }`}
        >
          All items
        </button>
        {cs.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setCat(String(c.id));
              setPage(0);
            }}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
              String(cat) === String(c.id)
                ? "bg-slate-900 text-white"
                : "bg-white ring-1 ring-slate-200"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader label="Loading listings..." />
      ) : ps.length ? (
        <>
          <div className="mb-5 flex justify-between text-sm text-slate-500">
            <span>{meta.totalElements ?? ps.length} listings</span>
            <span className="hidden gap-2 sm:flex">
              <SlidersHorizontal size={15} />
              Newest first
            </span>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ps.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                wished={wish.includes(p.id)}
                onWishChange={(value) =>
                  setWish((current) =>
                    value
                      ? [...current, p.id]
                      : current.filter((id) => id !== p.id)
                  )
                }
              />
            ))}
          </div>
          {meta.totalPages > 1 && (
            <div className="mt-10 flex justify-center gap-3">
              <button
                disabled={!page}
                onClick={() => setPage(page - 1)}
                className="rounded-xl border bg-white px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="py-2 text-sm text-slate-500">
                Page {page + 1} of {meta.totalPages}
              </span>
              <button
                disabled={page + 1 >= meta.totalPages}
                onClick={() => setPage(page + 1)}
                className="rounded-xl border bg-white px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-3xl border border-dashed bg-white py-20 text-center">
          <b>No listings found</b>
          <p className="mt-1 text-sm text-slate-500">
            Try a different search or category.
          </p>
        </div>
      )}
    </div>
  );
}
