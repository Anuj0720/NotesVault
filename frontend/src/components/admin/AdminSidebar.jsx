import { NavLink, useNavigate } from "react-router-dom";
import { LayoutGrid, Upload, ClipboardList, FolderOpen, LogOut, Layers } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/admin/upload", label: "Upload notes", icon: Upload },
  { to: "/admin/requests", label: "Requests", icon: ClipboardList },
  { to: "/admin/subjects", label: "Subjects", icon: FolderOpen },
];

export default function AdminSidebar() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="flex h-screen w-56 shrink-0 flex-col justify-between border-r border-line bg-white px-4 py-5">
      <div>
        <div className="mb-6 flex items-center gap-2 px-2">
          <Layers size={20} className="text-brand-blue" />
          <span className="text-[15px] font-semibold text-ink">NoteVault</span>
        </div>

        <nav className="flex flex-col gap-1">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium ${
                  isActive
                    ? "bg-brand-blue/10 text-brand-blue"
                    : "text-muted hover:bg-surface hover:text-ink"
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>

      <button
        onClick={() => {
          logout();
          navigate("/");
        }}
        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-muted hover:bg-surface hover:text-ink"
      >
        <LogOut size={16} /> Logout
      </button>
    </aside>
  );
}
