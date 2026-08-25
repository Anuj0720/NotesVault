import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "../components/shared/Navbar";
import NoteRow from "../components/subject/NoteRow";
import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";

function formatRetryAt(retryAt) {
  const date = new Date(retryAt);
  const now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return sameDay ? `today at ${time}` : `${date.toLocaleDateString()} at ${time}`;
}

export default function SubjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();

  const [subject, setSubject] = useState(null);
  const [notes, setNotes] = useState([]);
  const [accessState, setAccessState] = useState("loading"); // loading | locked | pending | approved | rejected | error
  const [retryAt, setRetryAt] = useState(null);
  const [requesting, setRequesting] = useState(false);
  const [requestError, setRequestError] = useState("");

  async function load() {
    try {
      const { subjects } = await api.get("/subjects");
      const found = subjects.find((s) => s.id === id);
      setSubject(found || null);

      if (!found) return setAccessState("error");

      setRetryAt(found.retryAt || null);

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

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const cooldownActive = retryAt && new Date(retryAt) > new Date();

  async function handleRequestAccess() {
    setRequesting(true);
    setRequestError("");
    try {
      await api.post(`/subjects/${id}/request-access`);
      await load();
    } catch (err) {
      setRequestError(err.message);
      // If the backend still says we're in cooldown (race condition edge
      // case), re-fetch so the countdown reflects the real server state.
      await load();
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
              {requestError && (
                <p className="mt-2 text-[12px] text-status-rejected">{requestError}</p>
              )}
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

              {cooldownActive ? (
                <p className="mt-2 text-[13px] text-status-rejected/80">
                  You can request access again {formatRetryAt(retryAt)}.
                </p>
              ) : (
                <button
                  onClick={handleRequestAccess}
                  disabled={requesting}
                  className="mt-3 rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white disabled:opacity-60"
                >
                  {requesting ? "Requesting…" : "Request access again"}
                </button>
              )}

              {requestError && (
                <p className="mt-2 text-[12px] text-status-rejected">{requestError}</p>
              )}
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
