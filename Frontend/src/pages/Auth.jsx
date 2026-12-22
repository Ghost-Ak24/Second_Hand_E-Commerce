import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Auth({ mode = "login" }) {
  const loginMode = mode === "login";
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(() => {
    const expiredMessage = sessionStorage.getItem("auth:expired");
    sessionStorage.removeItem("auth:expired");
    return expiredMessage || "";
  });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/products" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (loginMode) await login({ email: form.email, password: form.password });
      else await register(form);
      navigate(location.state?.from || "/products", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mesh min-h-[calc(100vh-72px)]">
      <div className="container-page grid min-h-[calc(100vh-72px)] items-center py-10 lg:grid-cols-2">
        <div className="hidden h-[620px] flex-col justify-between border-r border-[var(--border)] pr-12 lg:flex">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">Revora account</p>
            <h1 className="mt-5 max-w-lg text-5xl font-black leading-[1.02] tracking-[-0.04em]">
              Useful things.<br />A better next chapter.
            </h1>
          </div>
          <div className="surface-2 rounded-[16px] p-5 text-sm leading-6 text-[var(--muted)]">
            One account keeps your listings, purchase requests, wishlist, and reviews together.
          </div>
        </div>

        <form onSubmit={submit} className="mx-auto w-full max-w-md lg:ml-auto lg:mr-12">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--mint)]">{loginMode ? "Welcome back" : "Join Revora"}</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight">{loginMode ? "Log in" : "Create account"}</h2>
          {error && <div className="mt-5 rounded-[12px] border border-[rgba(251,113,133,.22)] bg-[rgba(251,113,133,.05)] p-3 text-sm text-[#fda4af]">{error}</div>}
          <div className="mt-7 space-y-4">
            {!loginMode && (
              <label>
                <span className="label">Name</span>
                <input required autoComplete="name" className="field" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              </label>
            )}
            <label>
              <span className="label">Email</span>
              <input required type="email" autoComplete="email" className="field" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            </label>
            <label>
              <span className="label">Password</span>
              <div className="relative">
                <input required minLength="6" autoComplete={loginMode ? "current-password" : "new-password"} type={showPassword ? "text" : "password"} className="field pr-12" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-[var(--muted)]" aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </label>
          </div>
          <button disabled={busy} className="btn-primary mt-7 w-full">
            {busy ? "Please wait..." : loginMode ? "Log in" : "Create account"}
            {!busy && <ArrowRight size={17} />}
          </button>
          <p className="mt-6 text-center text-sm text-[var(--muted)]">
            {loginMode ? "New to Revora? " : "Already have an account? "}
            <Link className="font-bold text-[var(--mint)]" to={loginMode ? "/register" : "/login"}>
              {loginMode ? "Create account" : "Log in"}
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
