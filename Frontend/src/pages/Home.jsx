import { useWishlist } from "../lib/useWishlist";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Search,
  ArrowUpRight,
  Repeat2,
  Send,
  Sparkles,
  Plus,
  TrendingUp,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";

const suggestions = ["Laptops", "Sneakers", "Headphones", "Cameras"];
const artwork = {
  electronics: 0,
  books: 1,
  furniture: 2,
  clothing: 3,
  fashion: 3,
  other: 4,
  gaming: 5,
  sports: 3,
};
const topics = [
  "Electronics",
  "Clothing",
  "Furniture",
  "Books",
  "Gaming",
  "Other",
].map((name) => ({ name }));

export default function Home() {
  const wishProps = useWishlist();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getCategories(), api.getProducts({ page: 0, size: 8 })])
      .then(([categoryData, productData]) => {
        setCategories(categoryData || []);
        setProducts(productData?.content || []);
      })
      .catch(() => {
        setFailed(true);
        setCategories([]);
        setProducts([]);
      })
      .finally(() => setLoading(false));
  }, []);

  function search(event) {
    event.preventDefault();
    navigate(
      `/products${query.trim() ? `?keyword=${encodeURIComponent(query.trim())}` : ""}`,
    );
  }

  return (
    <div className="home">
      <section className="hero">
        <div className="container-page stage">
          <div className="hero-copy">
            <div className="kicker">
              <Sparkles size={16} /> Secondhand marketplace
            </div>
            <h1>
              Second hand.
              <br />
              <span className="gradient">First choice.</span>
            </h1>
            <p>
              Buy and sell pre-loved tech, fashion, furniture and more. Give
              great finds a second life.
            </p>
            <form className="searchbox" onSubmit={search}>
              <Search size={21} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What are you looking for?"
                aria-label="Search products"
              />
              <button className="btn-primary" type="submit">
                Search <ArrowRight size={17} />
              </button>
            </form>
            <div className="popular">
              <TrendingUp size={16} />
              Try
              {suggestions.map((item) => (
                <Link
                  key={item}
                  to={"/products?keyword=" + encodeURIComponent(item)}
                >
                  {item}
                </Link>
              ))}
            </div>
          </div>
          <div className="orbit">
            <img src="/audio.jpg" alt="" fetchPriority="high" />
            <Link to="/products?keyword=Headphones" className="hotspot">
              <span />
              Headphones <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <div className="container-page">
        <section className="collection">
          <div className="row-title">
            <h2>Shop by category</h2>
            <Link to="/products">
              View all <ArrowRight size={17} />
            </Link>
          </div>
          <div className="tiles">
            {(categories.length ? categories : topics)
              .slice(0, 8)
              .map(({ id, name }) => {
                const art = Object.hasOwn(artwork, name.toLowerCase())
                  ? artwork[name.toLowerCase()]
                  : 4;
                return (
                  <Link
                    className={"tile card-hover art-" + art}
                    key={id ?? name}
                    to={
                      id != null
                        ? "/products?categoryId=" + id
                        : "/products?keyword=" + encodeURIComponent(name)
                    }
                  >
                    <div
                      className="sprite"
                      style={{
                        backgroundPosition:
                          (art % 3) * 50 +
                          "% " +
                          Math.floor(art / 3) * 100 +
                          "%",
                      }}
                    />
                    <div>
                      {name}
                      <ArrowUpRight size={17} />
                    </div>
                  </Link>
                );
              })}
          </div>
        </section>
        <section className="collection">
          <div className="row-title">
            <h2>Fresh listings</h2>
            <Link to="/products">
              Browse all <ArrowRight size={17} />
            </Link>
          </div>
          {loading ? (
            <Loader />
          ) : products.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.slice(0, 4).map((product) => (
                <ProductCard
                  {...wishProps(product.id)}
                  product={product}
                  key={product.id}
                />
              ))}
            </div>
          ) : (
            <div className="surface flex flex-wrap items-center justify-between gap-5 p-7">
              <p>
                {failed
                  ? "We couldn’t load the latest listings."
                  : "Be the first to list an item."}
              </p>
              <Link
                to={failed ? "/products" : "/sell"}
                className="btn-secondary"
              >
                {failed ? "Try marketplace" : "Sell an item"}
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </section>
        <section id="how" className="collection">
          <div className="row-title">
            <h2>How it works</h2>
            <Link to="/sell">
              <Plus size={16} /> Start selling
            </Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              [
                Search,
                "Discover",
                "Browse categories or search by item, condition and budget.",
              ],
              [
                Send,
                "Request",
                "Open a listing and send the seller a purchase request.",
              ],
              [
                Repeat2,
                "Exchange",
                "Once accepted, contact the seller from Orders to arrange the handoff.",
              ],
            ].map(([Icon, title, copy], i) => (
              <article key={title} className="surface p-7">
                <div className="kicker justify-between">
                  <Icon /> 0{i + 1}
                </div>
                <h3 className="mb-2 mt-8 text-xl font-bold">{title}</h3>
                <p className="text-sm text-[var(--muted)]">{copy}</p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
