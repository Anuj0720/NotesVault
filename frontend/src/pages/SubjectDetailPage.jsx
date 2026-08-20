import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/shared/Navbar";
import NoteRow from "../components/subject/NoteRow";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function SubjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [subject, setSubject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [accessState, setAccessState] = useState("loading"); // loading | locked | pending | approved | error
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const { subjects } = await api.get("/subjects");
        const found = subjects.find((s) => s.id === id);
        setSubject(found || null);

        if (!found) return setAccessState("error");

        if (found.status === "approved") {
          const { notes } = await api.get(`/subjects/${id}/notes`);
          setNotes(notes);
          setAccessState("approved");
        } else {
          setAccessState(found.status); // pending | locked | rejected
        }
      } catch {
        setAccessState("error");
      }
    }
    load();
  }, [id]);

  async function handleRequestAccess() {
    setRequesting(true);
    try {
      await api.post(`/subjects/${id}/request-access`);
      setAccessState("pending");
    } catch (err) {
      alert(err.message);
    } finally {
      setRequesting(false);
    }
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="mx-auto max-w-3xl px-8 py-10">
        <Link to="/" className="text-[13px] text-muted hover:text-ink">
          &larr; Browse
        </Link>

        {subject && (
          <div className="mt-4">
            <h1 className="text-2xl font-semibold text-ink">{subject.name}</h1>
            <p className="mt-1 text-[14px] text-muted">{subject.description}</p>
          </div>
        )}

        <div className="mt-8">
          {accessState === "loading" && (
            <p className="text-[14px] text-muted">Loading…</p>
          )}

          {accessState === "error" && (
            <p className="text-[14px] text-status-rejected">
              Couldn't load this subject.
            </p>
          )}

          {!user && accessState !== "loading" && (
            <div className="rounded-xl border border-line bg-surface p-6 text-center">
              <p className="text-[14px] text-muted">
                Log in to request access to this subject.
              </p>
              <Link
                to="/login"
                className="mt-3 inline-block rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white"
              >
                Log in
              </Link>
            </div>
          )}

          {user && accessState === "locked" && (
            <div className="rounded-xl border border-line bg-surface p-6 text-center">
              <p className="text-[14px] text-muted">
                You don't have access to this subject yet.
              </p>
              <button
                onClick={handleRequestAccess}
                disabled={requesting}
                className="mt-3 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
              >
                {requesting ? "Requesting…" : "Request access"}
              </button>
            </div>
          )}

          {user && accessState === "pending" && (
            <div className="rounded-xl border border-status-pendingBg bg-status-pendingBg p-6 text-center">
              <p className="text-[14px] font-medium text-status-pending">
                Your request is pending approval.
              </p>
            </div>
          )}

          {user && accessState === "rejected" && (
            <div className="rounded-xl border border-status-rejectedBg bg-status-rejectedBg p-6 text-center">
              <p className="text-[14px] font-medium text-status-rejected">
                Your request was not approved.
              </p>
            </div>
          )}

          {accessState === "approved" && (
            <div className="flex flex-col gap-3">
              {notes.map((note, i) => (
                <NoteRow key={note._id} note={note} index={i} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
