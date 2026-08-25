import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/shared/Navbar";
import Badge from "../components/ui/Badge";
import { api } from "../api/client";

export default function MyRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const { requests } = await api.get("/my-requests");
        setRequests(requests);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      <div className="mx-auto max-w-3xl px-8 py-10">
        <h1 className="text-2xl font-semibold text-ink">My requests</h1>

        {loading && (
          <p className="mt-8 text-[14px] text-muted">Loading…</p>
        )}

        {error && (
          <p className="mt-8 text-[14px] text-status-rejected">{error}</p>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="mt-8 rounded-xl border border-line bg-surface p-8 text-center">
            <p className="text-[14px] text-muted">
              You haven't requested access to any subjects yet.
            </p>
            <Link
              to="/"
              className="mt-3 inline-block rounded-lg bg-brand-blue px-4 py-2 text-[13px] font-medium text-white"
            >
              Browse subjects
            </Link>
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <div className="mt-6 overflow-hidden rounded-xl border border-line">
            <table className="w-full text-left text-[13px]">
              <thead className="bg-surface text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Subject</th>
                  <th className="px-4 py-3 font-medium">Requested on</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req._id} className="border-t border-line">
                    <td className="px-4 py-3 text-ink">
                      {req.subject?.name || "Deleted subject"}
                    </td>
                    <td className="px-4 py-3 text-muted">
                      {new Date(req.requestedAt || req.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={req.status === "approved" ? "approved" : req.status === "rejected" ? "rejected" : "pending"} />
                    </td>
                    <td className="px-4 py-3">
                      {req.status === "approved" && req.subject && (
                        <Link
                          to={`/subject/${req.subject._id}`}
                          className="font-medium text-brand-blue hover:underline"
                        >
                          View notes &rarr;
                        </Link>
                      )}
                      {req.status === "pending" && (
                        <span className="text-muted">Awaiting approval</span>
                      )}
                      {req.status === "rejected" && req.subject && (
                        <Link
                          to={`/subject/${req.subject._id}`}
                          className="font-medium text-brand-blue hover:underline"
                        >
                          View status &rarr;
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
