import { Layers } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="flex items-center justify-between border-b border-line px-8 py-4">
      <Link to="/" className="flex items-center gap-2">
        <Layers size={20} className="text-brand-blue" strokeWidth={2} />
        <span className="text-[15px] font-semibold text-ink">NoteVault</span>
      </Link>

      <nav className="flex items-center gap-6 text-[13px] text-muted">
        <Link to="/" className="hover:text-ink">
          Browse
        </Link>

        {user ? (
          <>
            <Link to="/my-requests" className="hover:text-ink">
              My requests
            </Link>
            {user.isAdmin && (
              <Link to="/admin" className="hover:text-ink">
                Admin
              </Link>
            )}
            <span className="text-ink">{user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-line px-3.5 py-1.5 font-medium text-ink hover:bg-surface"
            >
              Logout
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="rounded-lg border border-line px-3.5 py-1.5 font-medium text-ink hover:bg-surface"
          >
            Login
          </Link>
        )}
      </nav>
    </header>
  );
}
