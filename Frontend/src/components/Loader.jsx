export default function Loader({ label = "Loading..." }) {
  return (
    <div className="container-page flex min-h-64 items-center justify-center gap-3 text-sm font-semibold text-[var(--muted)]">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--mint)]" />
      {label}
    </div>
  );
}
