import Navbar from "../components/shared/Navbar";

export default function ComingSoonPage({ title }) {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="mx-auto max-w-5xl px-8 py-24 text-center">
        <h1 className="text-xl font-medium text-ink">{title}</h1>
        <p className="mt-2 text-[14px] text-muted">
          This page hasn't been built yet.
        </p>
      </div>
    </div>
  );
}
