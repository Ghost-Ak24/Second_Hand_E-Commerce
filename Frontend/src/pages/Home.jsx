import { useEffect, useState } from "react";
import { ArrowRight, Search, ShieldCheck, Repeat2, CircleDollarSign } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const suggestions = [
  "Gaming laptop under ₹40,000",
  "Affordable study table",
  "Smartphone in good condition",
  "Headphones under ₹2,000",
];

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts({ page: 0, size: 8 })])
      .then(([categoryData, productData]) => {
        setCategories(categoryData || []);
        setProducts(productData?.content || []);
      })
      .catch(() => {
        setCategories([]);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  function search(event) {
    event.preventDefault();
    navigate(`/products${query.trim() ? `?keyword=${encodeURIComponent(query.trim())}` : ""}`);
  }

  return (
    <div className="mesh">
      <section className="relative border-b border-[var(--border)]">
        <div className="hero-grid absolute inset-0 opacity-60" />
        <div className="container-page relative grid min-h-[620px] items-center gap-10 py-16 lg:grid-cols-[1.12fr_.88fr]">
          <div className="rise">
            <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(82,229,160,.18)] bg-[rgba(82,229,160,.055)] px-3 py-1.5 text-xs font-bold text-[var(--mint)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--mint)]" />
              Pre-owned, still full of possibility
            </div>
            <h1 className="mt-7 max-w-[760px] text-[clamp(3.25rem,7vw,6.6rem)] font-black leading-[0.92] tracking-[-0.065em] text-gradient">
              Give good
              <br />
              things another <span className="text-[var(--mint)]">life.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-[var(--muted)] sm:text-lg">
              A refined marketplace for buying and selling useful pre-owned items—simply, securely, and without the noise.
            </p>

            <form onSubmit={search} className="mt-8 max-w-2xl rounded-[14px] border border-[var(--border)] bg-[#101613]/95 p-2 shadow-2xl shadow-black/20">
              <div className="flex items-center gap-2">
                <Search size={19} className="ml-3 shrink-0 text-[var(--muted)]" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-12 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-[#75817c]"
                  placeholder="Search with natural language"
                  aria-label="Search products"
                />
                <button type="submit" className="btn-primary h-12 shrink-0 !px-4">
                  <span className="hidden sm:inline">Search</span>
                  <ArrowRight size={17} />
                </button>
              </div>
              <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-[var(--border)] px-1 pt-2">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion}
                    onClick={() => {
                      setQuery(suggestion);
                      navigate(`/products?keyword=${encodeURIComponent(suggestion)}`);
                    }}
                    className="whitespace-nowrap rounded-full border border-[var(--border)] px-3 py-1.5 text-[11px] font-bold text-[var(--muted)] transition hover:border-[rgba(82,229,160,.35)] hover:text-[var(--text)]"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </form>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/products" className="btn-primary">Explore marketplace <ArrowRight size={17} /></Link>
              <Link to="/sell" className="btn-secondary">Start selling</Link>
            </div>
          </div>

          <div className="relative hidden min-h-[460px] lg:block" aria-hidden="true">
            <div className="absolute right-2 top-8 h-[390px] w-[72%] rotate-3 rounded-[22px] border border-[var(--border)] bg-[linear-gradient(145deg,#18211e,#101613)] p-5 shadow-2xl">
              <div className="h-full rounded-[14px] border border-[rgba(82,229,160,.12)] bg-[radial-gradient(circle_at_60%_35%,rgba(82,229,160,.16),transparent_28%),#0d1311]" />
            </div>
            <div className="absolute bottom-8 left-0 w-[64%] rounded-[18px] border border-[var(--border)] bg-[#111816]/95 p-5 shadow-2xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--muted)]">Recently listed</span>
                <span className="h-2 w-2 rounded-full bg-[var(--mint)]" />
              </div>
              <div className="mt-5 h-28 rounded-[12px] border border-[var(--border)] bg-[linear-gradient(135deg,#1a2420,#0d1311)]" />
              <div className="mt-4 h-3 w-2/3 rounded-full bg-[#26312d]" />
              <div className="mt-2 h-3 w-1/3 rounded-full bg-[rgba(82,229,160,.25)]" />
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">Browse by type</p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">Explore categories</h2>
          </div>
          <Link to="/products" className="hidden items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--mint)] sm:flex">
            View all <ArrowRight size={15} />
          </Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
          {(categories.length ? categories : []).slice(0, 8).map((category, index) => (
            <Link key={category.id} to={`/products?categoryId=${category.id}`} className="surface card-hover rounded-[14px] p-5">
              <span className="text-xs font-bold text-[var(--muted)]">0{index + 1}</span>
              <h3 className="mt-10 text-sm font-bold sm:text-base">{category.name}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page pb-10">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">Fresh arrivals</p>
            <h2 className="mt-2 text-2xl font-black sm:text-3xl">Worth a second look</h2>
          </div>
          <Link to="/products" className="btn-secondary hidden sm:inline-flex">Browse all</Link>
        </div>
        {loading ? <Loader /> : (
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {products.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        )}
      </section>

      <section className="container-page py-16">
        <div className="grid overflow-hidden rounded-[20px] border border-[var(--border)] md:grid-cols-[1.25fr_.75fr]">
          <div className="p-7 sm:p-10">
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">How it works</p>
            <h2 className="mt-3 max-w-xl text-3xl font-black tracking-tight sm:text-4xl">Useful things deserve more than a drawer.</h2>
            <div className="mt-9 grid gap-6 sm:grid-cols-3">
              {[
                [ShieldCheck, "Discover", "Browse real listings by category or a natural-language search."],
                [CircleDollarSign, "Request", "Ask the seller for an item; no checkout or fake payment step."],
                [Repeat2, "Exchange", "The seller accepts or rejects, and the listing status stays accurate."],
              ].map(([Icon, title, copy]) => (
                <div key={title}>
                  <Icon size={20} className="text-[var(--mint)]" />
                  <h3 className="mt-4 font-bold">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{copy}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="surface-2 flex flex-col justify-between p-7 sm:p-10">
            <p className="max-w-sm text-2xl font-black leading-tight">Turn unused items into someone else's find.</p>
            <Link to="/sell" className="btn-primary mt-10 self-start">Create a listing <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
