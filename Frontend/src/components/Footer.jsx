import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[var(--border)]">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-8 w-8 place-items-center rounded-[9px] border border-[rgba(82,229,160,.28)] bg-[rgba(82,229,160,.08)]">
              <span className="h-3 w-3 rotate-45 rounded-[2px] border-2 border-[var(--mint)]" />
            </span>
            <b className="text-lg">Revora</b>
          </div>
          <p className="mt-4 max-w-md text-sm leading-6 text-[var(--muted)]">
            A practical marketplace for giving pre-owned items a longer life.
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-[var(--muted)]">
          <Link className="hover:text-[var(--text)]" to="/products">Marketplace</Link>
          <Link className="hover:text-[var(--text)]" to="/sell">Sell</Link>
          <Link className="hover:text-[var(--text)]" to="/wishlist">Wishlist</Link>
        </nav>
      </div>
      <div className="container-page border-t border-[var(--border)] py-5 text-xs text-[var(--muted)]">
        © {new Date().getFullYear()} Revora
      </div>
    </footer>
  );
}
