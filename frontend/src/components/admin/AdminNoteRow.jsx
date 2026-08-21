import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, Download, Trash2, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../../api/client";

export default function AdminNoteRow({ note, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: note._id,
  });

  const style = { transform: CSS.Transform.toString(transform), transition };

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
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 rounded-lg border border-line bg-white px-3 py-2.5"
    >
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab touch-none text-muted active:cursor-grabbing"
      >
        <GripVertical size={16} />
      </button>
      <FileText size={16} className="text-status-rejected" />
      <div className="flex-1 truncate">
        <p className="truncate text-[13px] font-medium text-ink">{note.filename}</p>
        <p className="text-[11px] text-muted">
          {new Date(note.createdAt).toLocaleDateString()}
        </p>
      </div>
      <Link to={`/notes/${note._id}/view`} className="text-muted hover:text-ink">
        <Eye size={16} />
      </Link>
      <button onClick={handleDownload} className="text-muted hover:text-ink">
        <Download size={16} />
      </button>
      <button
        onClick={() => onDelete(note._id)}
        className="text-muted hover:text-status-rejected"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
