import { Link } from "react-router-dom";
import { Brand } from "./Navbar";
import { ArrowUp } from "lucide-react";
export default function Footer() {
  return (
    <footer>
      <div className="container-page flex flex-wrap items-center gap-6">
        <Brand />
        <small>© {new Date().getFullYear()} Revora</small>
        <nav className="flex flex-wrap gap-5 md:ml-auto">
          <Link to="/products">Marketplace</Link>
          <Link to="/sell">Sell</Link>
          <Link to="/wishlist">Wishlist</Link>
          <Link to="/register">Join Revora</Link>
        </nav>
        <button
          className="icon-button"
          onClick={() => window.scrollTo(0, 0)}
          aria-label="Back to top"
        >
          <ArrowUp size={17} />
        </button>
      </div>
    </footer>
  );
}
