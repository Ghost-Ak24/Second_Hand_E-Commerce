import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, UserRound, LogOut, Heart, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

export function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Revora home">
      <img src="/mark.svg" alt="" width="39" />
      Revora
    </Link>
  );
}
export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  useEffect(() => {
    setOpen(false);
    if (hash === "#how") document.getElementById("how")?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);
  function signOut() {
    logout();
    setOpen(false);
    navigate("/");
  }
  return (
    <header
      className="topbar"
      onKeyDown={(e) => {
        if (e.key === "Escape") setOpen(false);
      }}
    >
      <div className="container-page bar">
        <Brand />
        <nav
          className={open ? "links expanded" : "links"}
          onClick={() => setOpen(false)}
          aria-label="Main"
        >
          <NavLink
            to="/"
            className={({ isActive }) => (isActive && !hash ? "active" : "")}
          >
            Home
          </NavLink>
          <NavLink to="/products">Marketplace</NavLink>
          {user ? (
            <NavLink to="/orders">Orders</NavLink>
          ) : (
            <Link className={hash === "#how" ? "active" : ""} to="/#how">
              How it works
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <NavLink to="/admin/categories">Admin</NavLink>
          )}
          <Link className="compact" to="/wishlist">
            Wishlist
          </Link>
          <Link className="compact" to={user ? "/profile" : "/login"}>
            {user ? "Profile" : "Log in"}
          </Link>
          {user ? (
            <button className="compact" onClick={signOut}>
              Log out
            </button>
          ) : (
            <Link className="compact" to="/register">
              Create account
            </Link>
          )}
        </nav>
        <div className="actions">
          <Link to="/wishlist" aria-label="Wishlist">
            <Heart size={20} />
          </Link>
          <Link to={user ? "/profile" : "/login"}>
            <UserRound size={18} />
            <span className="max-w-24 truncate">
              {user ? user.name : "Log in"}
            </span>
          </Link>
          {user && (
            <button aria-label="Log out" onClick={signOut}>
              <LogOut size={17} />
            </button>
          )}
          <Link to="/sell" className="btn-primary">
            <Plus size={18} />
            Sell item
          </Link>
          <button
            className="compact icon-button"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
