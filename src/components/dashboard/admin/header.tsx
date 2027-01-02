"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronDown, LogOut } from "lucide-react";
import { toast } from "sonner";
import { PreferenceControls } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { adminService } from "@/services/admin.service";
import { httpClient } from "@/lib/http-client";

export function AdminHeader() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const notificationsCount = useUiStore((s) => s.notificationsCount);
  const { t } = useTranslation();

  const handleLogout = async () => {
    try {
      await httpClient.post("/auth/logout");
    } catch {
      // ignore if already expired
    }
    logout();
    toast.success("Logged out");
    router.push("/login");
  };

  const { data: notifData } = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => adminService.getNotifications(),
    refetchInterval: 10_000,
    retry: false,
  });
  const unread = notifData?.unreadCount ?? notificationsCount;

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-6 shadow-sm">
      <div className="flex flex-1 items-center gap-3" />

      <div className="flex items-center gap-3">
        <PreferenceControls />

        <button
          type="button"
          onClick={() => router.push("/admin/notifications")}
          className="relative rounded-full p-2 text-muted transition hover:bg-surface hover:text-foreground cursor-pointer"
          aria-label={t("common.notifications")}
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white shadow">
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>

        <button
          type="button"
          className="flex items-center gap-3 rounded-xl px-2 py-1.5 transition hover:bg-surface"
        >
          <div className="relative h-9 w-9 overflow-hidden rounded-full bg-primary-subtle">
            {user?.avatarUrl ? (
              <Image
                src={user.avatarUrl}
                alt={user.name}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-primary">
                {user?.name?.charAt(0) ?? "A"}
              </span>
            )}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-foreground">
              {user?.name ?? "Admin User"}
            </p>
            <p className="text-xs text-muted">{t("roles.superAdmin")}</p>
          </div>
          <ChevronDown className="hidden h-4 w-4 text-muted sm:block" />
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger/10 transition cursor-pointer"
          title="Logout"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
