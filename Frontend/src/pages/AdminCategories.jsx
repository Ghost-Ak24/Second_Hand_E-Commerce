import { useEffect, useState } from "react";
import { Plus, Tags } from "lucide-react";
import { api } from "../lib/api";
import Loader from "../components/Loader";

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      setCategories(await api.getCategories());
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.createCategory({ name });
      setName("");
      await load();
    } catch (createError) {
      setError(createError.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="admincategories container-page max-w-5xl py-10 sm:py-14">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
        Admin
      </p>
      <h1 className="mt-2 text-4xl font-black tracking-tight">Categories</h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Manage the categories used by marketplace listings.
      </p>
      <form onSubmit={add} className="surface mt-7 flex gap-3 p-4">
        <input
          aria-label="New category"
          required
          className="field"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New category"
        />
        <button
          aria-label="Add category"
          disabled={busy}
          className="btn-primary shrink-0"
        >
          <Plus size={17} />{" "}
          <span className="hidden sm:inline">Add category</span>
        </button>
      </form>
      {error && <p className="mt-3 text-sm text-[#fda4af]">{error}</p>}
      <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="surface flex items-center justify-between rounded-[12px] p-4"
          >
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-[9px] border border-[var(--border)]">
                <Tags size={16} className="text-[var(--accent)]" />
              </span>
              <b>{category.name}</b>
            </div>
            <span className="text-xs font-bold text-[var(--muted)]">
              #{category.id}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
