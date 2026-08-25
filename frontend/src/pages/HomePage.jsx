import { useMemo, useState } from "react";
import Navbar from "../components/shared/Navbar";
import SearchBar from "../components/home/SearchBar";
import SubjectCard from "../components/home/SubjectCard";
import HeroScene from "../components/home/HeroScene";
import { useSubjects } from "../hooks/useSubjects";

export default function HomePage() {
  const [query, setQuery] = useState("");
  const { subjects, loading, error } = useSubjects();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter((s) => s.name.toLowerCase().includes(q));
  }, [query, subjects]);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <section className="bg-surface">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-6 py-12 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-16">
          <div className="text-center sm:max-w-md sm:text-left">
            <h1 className="text-[28px] font-semibold leading-[1.15] tracking-tight text-ink sm:text-[34px]">
              All your notes,
              <br />
              in order
            </h1>
            <p className="mt-4 text-[14px] leading-relaxed text-muted sm:text-[15px]">
              Request access to a subject, get approved, and read or download
              the full sequence — always in the order it was meant to be
              studied.
            </p>
          </div>
          <HeroScene />
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-6 py-10 sm:px-8">
        <div className="max-w-xl">
          <SearchBar value={query} onChange={setQuery} />
        </div>

        {loading && (
          <p className="mt-10 text-center text-[14px] text-muted">
            Loading subjects…
          </p>
        )}

        {error && (
          <p className="mt-10 text-center text-[14px] text-status-rejected">
            Couldn't reach the server: {error}
          </p>
        )}

        {!loading && !error && (
          <>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filtered.map((subject) => (
                <SubjectCard key={subject.id} subject={subject} />
              ))}
            </div>

            {filtered.length === 0 && (
              <p className="mt-10 text-center text-[14px] text-muted">
                No subjects match "{query}".
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
