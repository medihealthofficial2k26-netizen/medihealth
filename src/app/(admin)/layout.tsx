import { AdminHeader } from "@/components/dashboard/admin/header";
import { AdminSidebar } from "@/components/dashboard/admin/sidebar";
import { AuthGuard } from "@/components/dashboard/auth-guard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard requiredRole="super_admin">
      <div className="min-h-screen bg-background">
        <AdminSidebar />
        <div className="pl-64">
          <AdminHeader />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}
