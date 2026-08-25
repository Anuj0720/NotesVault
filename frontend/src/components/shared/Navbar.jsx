import { useState } from "react";
import { Layers, Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate("/");
  }

  return (
    <header className="relative border-b border-line px-6 py-4 sm:px-8">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <Layers size={20} className="text-brand-blue" strokeWidth={2} />
          <span className="text-[15px] font-semibold text-ink">NoteVault</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-[13px] text-muted sm:flex">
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

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen((v) => !v)}
          className="text-ink sm:hidden"
          aria-label="Toggle menu"
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav className="absolute inset-x-0 top-full z-20 flex flex-col gap-1 border-b border-line bg-white px-6 py-3 text-[14px] shadow-card sm:hidden">
          <Link to="/" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 text-ink hover:bg-surface">
            Browse
          </Link>
          {user ? (
            <>
              <Link to="/my-requests" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 text-ink hover:bg-surface">
                My requests
              </Link>
              {user.isAdmin && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 text-ink hover:bg-surface">
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-lg px-2 py-2 text-left text-status-rejected hover:bg-surface"
              >
                Logout ({user.name})
              </button>
            </>
          ) : (
            <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded-lg px-2 py-2 text-ink hover:bg-surface">
              Login
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
