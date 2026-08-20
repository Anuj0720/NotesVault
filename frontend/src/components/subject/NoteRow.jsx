import { FileText, Eye, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

export default function NoteRow({ note, index }) {
  async function handleDownload() {
    const blob = await api.get(`/notes/${note._id}/download`);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = note.filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex items-center gap-4 rounded-xl border border-line bg-white p-4">
      <span className="w-5 text-center text-[13px] text-muted">{index + 1}</span>
      <FileText size={20} className="text-status-rejected" />
      <div className="flex-1">
        <p className="text-[14px] font-medium text-ink">{note.filename}</p>
        <p className="text-[12px] text-muted">
          {new Date(note.createdAt).toLocaleDateString()}
        </p>
      </div>
      <Link
        to={`/notes/${note._id}/view`}
        className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-surface"
      >
        <Eye size={14} /> View
      </Link>
      <button
        onClick={handleDownload}
        className="flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[13px] font-medium text-ink hover:bg-surface"
      >
        <Download size={14} /> Download
      </button>
    </div>
  );
}
