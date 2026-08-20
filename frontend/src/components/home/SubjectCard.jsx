import { Network, Settings, Database, Share2 } from "lucide-react";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge";

const ICONS = {
  network: Network,
  settings: Settings,
  database: Database,
  share: Share2,
};

export default function SubjectCard({ subject }) {
  const Icon = ICONS[subject.icon] ?? Network;

  return (
    <Link
      to={`/subject/${subject.id}`}
      className="group flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 shadow-card transition hover:border-brand-blue/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink">
          <Icon size={20} strokeWidth={1.75} />
        </div>
        <Badge status={subject.status} />
      </div>

      <div>
        <h3 className="text-[15px] font-medium leading-snug text-ink">
          {subject.name}
        </h3>
        <p className="mt-1 text-[13px] text-muted">{subject.noteCount} notes</p>
      </div>
    </Link>
  );
}
