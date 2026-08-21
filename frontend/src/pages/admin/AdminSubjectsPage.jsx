import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Network, Settings, Database, Share2, MoreVertical } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import Modal from "../../components/ui/Modal";
import { api } from "../../api/client";

const ICONS = { network: Network, settings: Settings, database: Database, share: Share2 };
const ICON_OPTIONS = Object.keys(ICONS);

export default function AdminSubjectsPage() {
  const [subjects, setSubjects] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [form, setForm] = useState({ name: "", description: "", icon: "network" });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  async function load() {
    setLoading(true);
    const { subjects } = await api.get("/admin/subjects");
    setSubjects(subjects);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setFormError("");
    try {
      await api.post("/subjects", form);
      setShowModal(false);
      setForm({ name: "", description: "", icon: "network" });
      load();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Delete this subject and all its notes? This can't be undone.")) return;
    await api.delete(`/subjects/${id}`);
    setOpenMenuId(null);
    load();
  }

  const filtered = subjects.filter((s) =>
    s.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <AdminLayout>
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-ink">Subjects</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white"
        >
          <Plus size={15} /> Add subject
        </button>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search subjects by name"
        className="mt-6 h-10 w-full max-w-sm rounded-lg border border-line bg-white px-3 text-[14px] outline-none"
      />

      {loading ? (
        <p className="mt-8 text-[14px] text-muted">Loading…</p>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const Icon = ICONS[s.icon] ?? Network;
            return (
              <div
                key={s.id}
                className="relative rounded-xl border border-line bg-white p-5"
              >
                <button
                  onClick={() => setOpenMenuId(openMenuId === s.id ? null : s.id)}
                  className="absolute right-3 top-3 text-muted hover:text-ink"
                >
                  <MoreVertical size={16} />
                </button>

                {openMenuId === s.id && (
                  <div className="absolute right-3 top-9 z-10 w-32 rounded-lg border border-line bg-white py-1 shadow-card">
                    <button
                      onClick={() => handleDelete(s.id)}
                      className="w-full px-3 py-1.5 text-left text-[13px] text-status-rejected hover:bg-status-rejectedBg"
                    >
                      Delete
                    </button>
                  </div>
                )}

                <Link to={`/admin/subjects/${s.id}`} className="block">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-ink">
                    <Icon size={20} strokeWidth={1.75} />
                  </div>
                  <p className="mt-3 text-[15px] font-medium text-ink">{s.name}</p>
                  <p className="mt-1 text-[12px] text-muted">
                    {s.noteCount} notes &middot; {s.approvedUserCount} approved users
                  </p>
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <Modal title="Add subject" onClose={() => setShowModal(false)}>
          <form onSubmit={handleCreate}>
            <label className="block text-[13px] font-medium text-ink">
              Name
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none"
              />
            </label>

            <label className="mt-3 block text-[13px] font-medium text-ink">
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-[14px] outline-none"
              />
            </label>

            <label className="mt-3 block text-[13px] font-medium text-ink">
              Icon
              <select
                value={form.icon}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
                className="mt-1.5 h-10 w-full rounded-lg border border-line px-3 text-[14px] outline-none"
              >
                {ICON_OPTIONS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </label>

            {formError && (
              <p className="mt-2 text-[13px] text-status-rejected">{formError}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 h-10 w-full rounded-lg bg-brand-blue text-[14px] font-medium text-white disabled:opacity-60"
            >
              {submitting ? "Creating…" : "Create subject"}
            </button>
          </form>
        </Modal>
      )}
    </AdminLayout>
  );
}
