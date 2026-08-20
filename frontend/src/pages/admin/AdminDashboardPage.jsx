import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/admin/AdminLayout";
import StatCard from "../../components/admin/StatCard";
import Badge from "../../components/ui/Badge";
import { api } from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [statsRes, requestsRes] = await Promise.all([
          api.get("/admin/stats"),
          api.get("/admin/requests?status=pending"),
        ]);
        setStats(statsRes);
        setRecent(requestsRes.requests.slice(0, 5));
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, []);

  return (
    <AdminLayout>
      <h1 className="text-xl font-semibold text-ink">
        Welcome back{user?.name ? `, ${user.name}` : ""}
      </h1>

      {error && <p className="mt-4 text-[14px] text-status-rejected">{error}</p>}

      {stats && (
        <div className="mt-6 grid grid-cols-3 gap-4">
          <StatCard label="Pending requests" value={stats.pendingRequests} />
          <StatCard label="Total users" value={stats.totalUsers} />
          <StatCard label="Total subjects" value={stats.totalSubjects} />
        </div>
      )}

      <div className="mt-8 rounded-xl border border-line bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-ink">
            Recent access requests
          </h2>
          <Link
            to="/admin/requests"
            className="text-[13px] font-medium text-brand-blue hover:underline"
          >
            View all
          </Link>
        </div>

        {recent.length === 0 ? (
          <p className="mt-4 text-[13px] text-muted">No pending requests.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {recent.map((r) => (
              <div key={r._id} className="flex items-center justify-between text-[13px]">
                <span className="text-ink">
                  {r.user?.name} &middot; {r.subject?.name}
                </span>
                <Badge status="pending" />
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
