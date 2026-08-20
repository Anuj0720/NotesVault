import { Search } from "lucide-react";

export default function SearchBar({ value, onChange }) {
  return (
    <div className="flex h-12 items-center gap-3 rounded-full border border-line bg-white px-5 shadow-card focus-within:border-brand-blue/50">
      <Search size={18} className="shrink-0 text-muted" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search subjects, e.g. DSA"
        className="h-full w-full bg-transparent text-[14px] text-ink outline-none placeholder:text-muted"
      />
    </div>
  );
}
