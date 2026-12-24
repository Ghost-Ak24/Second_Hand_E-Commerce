import { Save, Trash2, Upload, ChevronDown, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/Loader";

const initialForm = {
  title: "",
  description: "",
  price: "",
  productCondition: "GOOD",
  categoryId: "",
  imageUrls: [],
};

export default function Sell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const edit = params.get("edit");
  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        setError("");
        const categoryData = await api.getCategories();
        if (!Array.isArray(categoryData))
          throw new Error("Invalid category data received");
        setCategories(categoryData);
        if (edit) {
          const product = await api.getProduct(edit);
          if (!user || Number(product.sellerId) !== Number(user.userId)) {
            navigate("/products");
            return;
          }
          setForm({
            title: product.title || "",
            description: product.description || "",
            price: product.price || "",
            productCondition: product.productCondition || "GOOD",
            categoryId:
              product.categoryId !== null && product.categoryId !== undefined
                ? String(product.categoryId)
                : "",
            imageUrls: product.imageUrls || [],
          });
        } else setForm(initialForm);
      } catch (loadError) {
        setError(loadError.message || "Failed to load sell page");
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [edit, navigate, user]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function uploadImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (form.imageUrls.length >= 5) {
      setError("You can upload maximum 5 images.");
      event.target.value = "";
      return;
    }
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }
    const data = new FormData();
    data.append("image", file);
    try {
      setUploading(true);
      setError("");
      const response = await api.uploadImage(data);
      if (!response?.url)
        throw new Error("Image upload failed: URL not received");
      setForm((current) => ({
        ...current,
        imageUrls: [...current.imageUrls, response.url],
      }));
    } catch (uploadError) {
      setError(uploadError.message || "Failed to upload image");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  }

  function removeImage(index) {
    setForm((current) => ({
      ...current,
      imageUrls: current.imageUrls.filter(
        (_, itemIndex) => itemIndex !== index,
      ),
    }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (!form.categoryId) {
      setError("Please select a category.");
      return;
    }
    if (form.imageUrls.length === 0) {
      setError("Please upload at least one image.");
      return;
    }
    setBusy(true);
    try {
      const productData = {
        title: form.title.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        productCondition: form.productCondition,
        categoryId: Number(form.categoryId),
        imageUrls: form.imageUrls,
      };
      const product = edit
        ? await api.updateProduct(edit, productData)
        : await api.createProduct(productData);
      navigate(`/products/${product.id}`);
    } catch (submitError) {
      setError(submitError.message || "Failed to save product");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loader />;

  return (
    <div className="sell container-page py-10 sm:py-14">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft size={16} /> Marketplace
      </Link>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--accent)]">
            {edit ? "Edit listing" : "Sell an item"}
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
            {edit ? "Refine your listing." : "Tell buyers what you're selling."}
          </h1>
          {error && (
            <div className="mt-5 rounded-[12px] border border-[rgba(251,113,133,.22)] bg-[rgba(251,113,133,.05)] p-3 text-sm text-[#fda4af]">
              {error}
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-5">
            <section className="surface rounded-[16px] p-5 sm:p-7">
              <h2 className="font-black">
                <span>01</span> Listing details
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <label className="sm:col-span-2">
                  <span className="label">Title</span>
                  <input
                    required
                    className="field"
                    maxLength={150}
                    value={form.title}
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    placeholder="e.g. Engineering Mathematics Book"
                  />
                </label>
                <label>
                  <span className="label">Price (₹)</span>
                  <input
                    required
                    type="number"
                    min="0.01"
                    step="0.01"
                    className="field"
                    value={form.price}
                    onChange={(event) =>
                      updateField("price", event.target.value)
                    }
                    placeholder="500"
                  />
                </label>
                <label>
                  <span className="label">Category</span>
                  <div className="relative">
                    <select
                      required
                      value={form.categoryId}
                      onChange={(event) =>
                        updateField("categoryId", event.target.value)
                      }
                      className="field appearance-none pr-10"
                    >
                      <option value="">Choose category</option>
                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      size={17}
                      className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
                    />
                  </div>
                </label>
                <label className="sm:col-span-2">
                  <span className="label">Condition</span>
                  <select
                    className="field"
                    value={form.productCondition}
                    onChange={(event) =>
                      updateField("productCondition", event.target.value)
                    }
                  >
                    {["NEW", "LIKE_NEW", "GOOD", "FAIR", "POOR"].map(
                      (condition) => (
                        <option key={condition} value={condition}>
                          {condition.replaceAll("_", " ")}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <label className="sm:col-span-2">
                  <span className="label">Description</span>
                  <textarea
                    required
                    rows="6"
                    className="field resize-y"
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    placeholder="Describe the item, its condition, age, and any defects."
                  />
                </label>
              </div>
            </section>

            <section className="surface rounded-[16px] p-5 sm:p-7">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-black">
                    <span>02</span> Photos
                  </h2>
                  <p className="mt-1 text-xs text-[var(--muted)]">
                    JPG, PNG or WEBP · Maximum 5 MB
                  </p>
                </div>
                <span className="text-sm font-bold text-[var(--muted)]">
                  {form.imageUrls.length}/5
                </span>
              </div>
              {form.imageUrls.length < 5 && (
                <label
                  className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-[12px] border border-dashed p-8 text-center transition ${uploading ? "border-[rgba(255,78,165,.35)]" : "border-[var(--border)] hover:border-[rgba(255,78,165,.42)]"}`}
                >
                  <Upload size={26} className="text-[var(--accent)]" />
                  <p className="mt-3 font-bold">
                    {uploading ? "Uploading image..." : "Choose an image"}
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={uploadImage}
                    disabled={uploading}
                  />
                </label>
              )}
              {form.imageUrls.length > 0 && (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {form.imageUrls.map((url, index) => (
                    <div
                      key={`${url}-${index}`}
                      className="relative aspect-[4/3] overflow-hidden rounded-[10px] bg-[#0e0c14]"
                    >
                      <img
                        src={url}
                        alt={`Product ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="icon-button absolute right-2 top-2 h-8 w-8 text-[#fb7185]"
                        aria-label={`Remove image ${index + 1}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
            <button
              type="submit"
              disabled={busy || uploading || categories.length === 0}
              className="btn-primary w-full"
            >
              <Save size={17} />{" "}
              {busy ? "Saving..." : edit ? "Save changes" : "Publish listing"}
            </button>
          </form>
        </div>

        <aside className="hidden lg:block lg:order-first">
          <div className="sticky top-24">
            <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-[var(--muted)]">
              Listing preview
            </p>
            <div className="surface overflow-hidden rounded-[16px]">
              <div className="aspect-[4/3] overflow-hidden bg-[#0e0c14]">
                {form.imageUrls[0] ? (
                  <img
                    src={form.imageUrls[0]}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-xs font-bold text-[var(--muted)]">
                    IMAGE PREVIEW
                  </div>
                )}
              </div>
              <div className="p-5">
                <h2 className="line-clamp-1 font-black">
                  {form.title || "Untitled listing"}
                </h2>
                <p className="mt-2 text-xl font-black text-[var(--accent)]">
                  ₹
                  {form.price
                    ? Number(form.price).toLocaleString("en-IN")
                    : "0"}
                </p>
                <p className="mt-4 line-clamp-3 text-sm leading-6 text-[var(--muted)]">
                  {form.description || "Your description will appear here."}
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
