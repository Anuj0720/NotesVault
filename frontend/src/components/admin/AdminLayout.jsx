import { useState } from "react";
import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";

export default function AdminLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <AdminSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3 sm:hidden">
          <button onClick={() => setSidebarOpen(true)} className="text-ink">
            <Menu size={20} />
          </button>
          <span className="text-[14px] font-semibold text-ink">NoteVault Admin</span>
        </div>

        <main className="flex-1 overflow-auto px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
