import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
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
import { Pencil, Upload } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import AdminNoteRow from "../../components/admin/AdminNoteRow";
import { api } from "../../api/client";

export default function AdminSubjectDetailPage() {
  const { id } = useParams();

  const [subject, setSubject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [approvedUsers, setApprovedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editing, setEditing] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [descDraft, setDescDraft] = useState("");

  const sensors = useSensors(useSensor(PointerSensor));

  async function load() {
    setLoading(true);
    try {
      const { subject, notes, approvedUsers } = await api.get(`/admin/subjects/${id}`);
      setSubject(subject);
      setNameDraft(subject?.name || "");
      setDescDraft(subject?.description || "");
      setNotes(notes);
      setApprovedUsers(approvedUsers);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    try {
      await api.put(`/subjects/${id}`, { name: nameDraft, description: descDraft });
      setEditing(false);
      load();
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDeleteNote(noteId) {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    try {
      await api.delete(`/notes/${noteId}`);
      setNotes((prev) => prev.filter((n) => n._id !== noteId));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleDragEnd(event) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = notes.findIndex((n) => n._id === active.id);
    const newIndex = notes.findIndex((n) => n._id === over.id);
    const reordered = arrayMove(notes, oldIndex, newIndex);
    setNotes(reordered);

    try {
      await api.put(`/subjects/${id}/notes/reorder`, {
        order: reordered.map((n) => n._id),
      });
    } catch (err) {
      alert(err.message);
      load(); // revert to server truth on failure
    }
  }

  async function handleRevoke(userId) {
    if (!confirm("Revoke this user's access?")) return;
    try {
      await api.post(`/admin/subjects/${id}/revoke/${userId}`);
      setApprovedUsers((prev) => prev.filter((u) => u.userId !== userId));
    } catch (err) {
      alert(err.message);
    }
  }

  if (loading) {
    return (
      <AdminLayout>
        <p className="text-[14px] text-muted">Loading…</p>
      </AdminLayout>
    );
  }

  if (error || !subject) {
    return (
      <AdminLayout>
        <p className="text-[14px] text-status-rejected">
          {error || "Subject not found"}
        </p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <Link to="/admin/subjects" className="text-[13px] text-muted hover:text-ink">
        &larr; Subjects
      </Link>

      <div className="mt-3 flex items-center justify-between">
        {editing ? (
          <form onSubmit={handleSaveEdit} className="flex-1 max-w-lg">
            <input
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              className="h-9 w-full rounded-lg border border-line px-3 text-[16px] font-semibold outline-none"
            />
            <input
              value={descDraft}
              onChange={(e) => setDescDraft(e.target.value)}
              placeholder="Description"
              className="mt-2 h-9 w-full rounded-lg border border-line px-3 text-[13px] outline-none"
            />
            <div className="mt-2 flex gap-2">
              <button
                type="submit"
                className="rounded-lg bg-brand-blue px-3 py-1.5 text-[12px] font-medium text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg border border-line px-3 py-1.5 text-[12px] text-ink"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-ink">{subject.name}</h1>
              <button onClick={() => setEditing(true)} className="text-muted hover:text-ink">
                <Pencil size={15} />
              </button>
            </div>
            <p className="mt-1 text-[13px] text-muted">
              {notes.length} notes &middot; {approvedUsers.length} approved users
            </p>
          </div>
        )}

        <Link
          to="/admin/upload"
          className="flex items-center gap-1.5 rounded-lg bg-brand-blue px-3.5 py-2 text-[13px] font-medium text-white"
        >
          <Upload size={14} /> Upload note
        </Link>
      </div>

      <div className="mt-6">
        {notes.length === 0 ? (
          <p className="text-[13px] text-muted">No notes uploaded yet.</p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={notes.map((n) => n._id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="flex flex-col gap-2">
                {notes.map((note) => (
                  <AdminNoteRow key={note._id} note={note} onDelete={handleDeleteNote} />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <div className="mt-8 rounded-xl border border-line bg-white p-4">
        <h2 className="text-[14px] font-semibold text-ink">Approved users</h2>
        {approvedUsers.length === 0 ? (
          <p className="mt-2 text-[13px] text-muted">No one has access yet.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-2">
            {approvedUsers.map((u) => (
              <div key={u.requestId} className="flex items-center justify-between text-[13px]">
                <span className="text-ink">
                  {u.name} <span className="text-muted">({u.email})</span>
                </span>
                <button
                  onClick={() => handleRevoke(u.userId)}
                  className="text-[12px] font-medium text-status-rejected hover:underline"
                >
                  Revoke access
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
