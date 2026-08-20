import { useEffect, useState } from "react";
import AdminLayout from "../../components/admin/AdminLayout";
import { api } from "../../api/client";

export default function AdminRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actingId, setActingId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const { requests } = await api.get("/admin/requests?status=pending");
      setRequests(requests);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDecision(requestId, decision) {
    setActingId(requestId);
    try {
      await api.post(`/admin/requests/${requestId}/${decision}`);
      setRequests((prev) => prev.filter((r) => r._id !== requestId));
    } catch (err) {
      alert(err.message);
    } finally {
      setActingId(null);
    }
  }

  return (
    <AdminLayout>
      <h1 className="text-xl font-semibold text-ink">Requests</h1>
      <p className="mt-1 text-[13px] text-muted">
        Pending access requests awaiting your decision.
      </p>

      {loading && <p className="mt-6 text-[14px] text-muted">Loading…</p>}
      {error && <p className="mt-6 text-[14px] text-status-rejected">{error}</p>}

      {!loading && !error && requests.length === 0 && (
        <p className="mt-6 text-[14px] text-muted">
          No pending requests right now.
        </p>
      )}

      {!loading && !error && requests.length > 0 && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-white">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-surface text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Subject requested</th>
                <th className="px-4 py-3 font-medium">Date</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id} className="border-t border-line">
                  <td className="px-4 py-3 text-ink">
                    {r.user?.name}
                    <div className="text-[12px] text-muted">{r.user?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-ink">{r.subject?.name}</td>
                  <td className="px-4 py-3 text-muted">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleDecision(r._id, "approve")}
                        disabled={actingId === r._id}
                        className="rounded-lg border border-status-approved px-3 py-1 text-[12px] font-medium text-status-approved hover:bg-status-approvedBg disabled:opacity-50"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleDecision(r._id, "reject")}
                        disabled={actingId === r._id}
                        className="rounded-lg border border-status-rejected px-3 py-1 text-[12px] font-medium text-status-rejected hover:bg-status-rejectedBg disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
