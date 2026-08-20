import { useEffect, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";
import { UploadCloud } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import SortableFileRow from "../../components/admin/SortableFileRow";
import { api } from "../../api/client";

export default function AdminUploadPage() {
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState("");
  const [items, setItems] = useState([]); // [{ id, file }]
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    api.get("/subjects").then(({ subjects }) => {
      setSubjects(subjects);
      if (subjects[0]) setSubjectId(subjects[0].id);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    onDrop: (accepted) => {
      const newItems = accepted.map((file) => ({
        id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
        file,
      }));
      setItems((prev) => [...prev, ...newItems]);
    },
  });

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prev) => {
      const oldIndex = prev.findIndex((i) => i.id === active.id);
      const newIndex = prev.findIndex((i) => i.id === over.id);
      return arrayMove(prev, oldIndex, newIndex);
    });
  }

  function handleRemove(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  async function handleUpload() {
    if (!subjectId || items.length === 0) return;

    setUploading(true);
    setMessage("");
    try {
      const formData = new FormData();
      // Order matters: files are appended in the sequence the user set,
      // and the backend assigns orderIndex in upload order.
      items.forEach(({ file }) => formData.append("files", file));

      await api.post(`/subjects/${subjectId}/notes`, formData, { isFormData: true });

      setMessage(`Uploaded ${items.length} file(s) successfully.`);
      setItems([]);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setUploading(false);
    }
  }

  const selectedSubject = subjects.find((s) => s.id === subjectId);

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-ink">
          Upload notes{selectedSubject ? ` to ${selectedSubject.name}` : ""}
        </h1>
      </div>

      <label className="mt-6 block max-w-xs text-[13px] font-medium text-ink">
        Subject
        <select
          value={subjectId}
          onChange={(e) => setSubjectId(e.target.value)}
          className="mt-1.5 h-10 w-full rounded-lg border border-line bg-white px-3 text-[14px] outline-none"
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </label>

      <div
        {...getRootProps()}
        className={`mt-6 flex h-40 max-w-xl cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed ${
          isDragActive ? "border-brand-blue bg-brand-blue/5" : "border-line bg-white"
        }`}
      >
        <input {...getInputProps()} />
        <UploadCloud size={26} className="text-muted" />
        <p className="text-[13px] text-muted">
          Drag PDFs here or click to browse
        </p>
      </div>

      {items.length > 0 && (
        <div className="mt-6 max-w-xl">
          <p className="mb-2 text-[12px] text-muted">
            Drag to set the order these notes will appear in.
          </p>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-2">
                {items.map((item) => (
                  <SortableFileRow
                    key={item.id}
                    id={item.id}
                    file={item.file}
                    onRemove={handleRemove}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>

          <button
            onClick={handleUpload}
            disabled={uploading || !subjectId}
            className="mt-4 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
          >
            {uploading ? "Uploading…" : `Upload ${items.length} file(s)`}
          </button>
        </div>
      )}

      {message && (
        <p className="mt-4 max-w-xl text-[13px] text-muted">{message}</p>
      )}
    </AdminLayout>
  );
}
