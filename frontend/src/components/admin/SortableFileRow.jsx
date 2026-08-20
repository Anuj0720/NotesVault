import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, X, FileText } from "lucide-react";

export default function SortableFileRow({ id, file, onRemove }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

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
        <p className="truncate text-[13px] font-medium text-ink">{file.name}</p>
        <p className="text-[11px] text-muted">{(file.size / 1024 / 1024).toFixed(1)} MB</p>
      </div>
      <button onClick={() => onRemove(id)} className="text-muted hover:text-status-rejected">
        <X size={16} />
      </button>
    </div>
  );
}
