import { UserRound, ShieldCheck, LogOut, ShoppingBag, Heart, Package } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() { logout(); navigate("/"); }

  return (
    <div className="container-page py-10 sm:py-14">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">Account</p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">Your profile</h1>
      <div className="mt-8 grid gap-5 lg:grid-cols-[.65fr_1.35fr]">
        <section className="surface rounded-[16px] p-6">
          <div className="grid h-16 w-16 place-items-center rounded-full border border-[rgba(82,229,160,.22)] bg-[rgba(82,229,160,.07)] text-[var(--mint)]">
            <UserRound size={28} />
          </div>
          <h2 className="mt-5 text-xl font-black">{user.name}</h2>
          <p className="mt-1 text-sm text-[var(--muted)]">{user.email}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-bold text-[var(--muted)]">
            <ShieldCheck size={14} className="text-[var(--mint)]" /> {user.role}
          </div>
          <button onClick={signOut} className="btn-danger mt-8 w-full"><LogOut size={16} /> Log out</button>
        </section>
        <section className="grid gap-3 sm:grid-cols-2">
          {[
            [ShoppingBag, "Orders", "Manage purchases and selling requests", "/orders"],
            [Heart, "Wishlist", "View saved listings", "/wishlist"],
            [Package, "Sell", "Create or edit a listing", "/sell"],
          ].map(([Icon, title, copy, to]) => (
            <Link key={title} to={to} className="surface card-hover rounded-[16px] p-6">
              <Icon size={20} className="text-[var(--mint)]" />
              <h2 className="mt-10 font-black">{title}</h2>
              <p className="mt-2 text-sm text-[var(--muted)]">{copy}</p>
            </Link>
          ))}
        </section>
      </div>
    </div>
  );
}
