import AdminSidebar from "./AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden bg-surface">
      <AdminSidebar />
      <main className="flex-1 overflow-auto px-8 py-8">{children}</main>
    </div>
  );
}
