export default function Loader({ label = "Loading…" }) {
  return (
    <div role="status" className="loading">
      <i />
      {label}
    </div>
  );
}
