import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, UserRound, LogOut, Search, Heart, Plus, Shield } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  function signOut() {
    logout();
    setOpen(false);
    navigate("/");
  }

  const linkClass = ({ isActive }) =>
    `relative py-2 text-sm font-semibold transition ${isActive ? "text-[var(--text)]" : "text-[var(--muted)] hover:text-[var(--text)]"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[#090d0c]/88 backdrop-blur-xl">
      <div className="container-page flex h-[72px] items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Revora home">
          <span className="relative grid h-9 w-9 place-items-center rounded-[10px] border border-[rgba(82,229,160,.28)] bg-[rgba(82,229,160,.08)]">
            <span className="h-3.5 w-3.5 rotate-45 rounded-[3px] border-2 border-[var(--mint)]" />
          </span>
          <span className="text-[19px] font-black tracking-tight">Revora</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Primary navigation">
          <NavLink to="/products" className={linkClass}>Explore</NavLink>
          {user && <NavLink to="/orders" className={linkClass}>Orders</NavLink>}
          {user?.role === "ADMIN" && <NavLink to="/admin/categories" className={linkClass}>Admin</NavLink>}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link to="/products" className="icon-button" aria-label="Search products">
            <Search size={17} />
          </Link>
          {user && (
            <Link to="/wishlist" className="icon-button" aria-label="Wishlist">
              <Heart size={17} />
            </Link>
          )}
          {user ? (
            <>
              <Link to="/sell" className="btn-primary !py-2.5 !px-4"><Plus size={16} /> Sell</Link>
              <Link to="/profile" className="ml-1 flex h-10 items-center gap-2 rounded-full border border-[var(--border)] px-3 text-sm font-bold">
                <UserRound size={15} />
                <span className="max-w-28 truncate">{user.name}</span>
              </Link>
              <button onClick={signOut} className="icon-button text-[var(--muted)]" aria-label="Log out"><LogOut size={16} /></button>
            </>
          ) : (
            <>
              <Link to="/login" className="px-3 py-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)]">Log in</Link>
              <Link to="/register" className="btn-primary !py-2.5 !px-4">Join Revora</Link>
            </>
          )}
        </div>

        <button className="icon-button md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Toggle menu">
          {open ? <X size={19} /> : <Menu size={19} />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[#090d0c] md:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            <NavLink to="/products" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Explore</NavLink>
            {user && (
              <>
                <NavLink to="/sell" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Sell an item</NavLink>
                <NavLink to="/orders" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Orders</NavLink>
                <NavLink to="/wishlist" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Wishlist</NavLink>
                <NavLink to="/profile" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Profile</NavLink>
                {user.role === "ADMIN" && <NavLink to="/admin/categories" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-bold">Category administration</NavLink>}
                <button onClick={signOut} className="mt-2 rounded-lg border border-[var(--border)] px-3 py-3 text-left text-sm font-bold text-[var(--danger)]">Log out</button>
              </>
            )}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="btn-secondary">Log in</Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-primary">Join</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
