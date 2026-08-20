export default function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-[13px] text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-ink">{value}</p>
    </div>
  );
}
