"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, CheckCheck, ChevronDown, LogOut, Menu } from "lucide-react";
import { toast } from "sonner";
import { PreferenceControls } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { merchantService } from "@/services/merchant.service";
import { formatDateTimeDDMMYY } from "@/lib/utils";
import { httpClient } from "@/lib/http-client";

export function MerchantHeader() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const [notifOpen, setNotifOpen] = useState(false);
  const { t } = useTranslation();

  const { data: notifData } = useQuery({
    queryKey: ["merchant", "notifications"],
    queryFn: () => merchantService.getNotifications(),
    refetchInterval: 10_000,
    retry: false,
  });

  const markReadMut = useMutation({
    mutationFn: (id: string) => merchantService.markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["merchant", "notifications"] }),
  });

  const markAllReadMut = useMutation({
    mutationFn: () => merchantService.markAllNotificationsRead(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["merchant", "notifications"] }),
  });

  const notificationsCount = notifData?.unreadCount ?? 0;

  const handleLogout = async () => {
    try {
      await httpClient.post("/auth/logout");
    } catch {
      // ignore if already expired
    }
    logout();
    toast.success("Logged out");
    router.push("/login?role=merchant");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card px-6 shadow-sm">
      <div className="flex flex-1 items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-muted hover:bg-surface lg:hidden"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <PreferenceControls />

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-full p-2 text-muted transition hover:bg-surface hover:text-foreground cursor-pointer"
            aria-label={t("common.notifications")}
            title="Notifications"
          >
            <Bell className="h-5 w-5" />
            {notificationsCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-bold text-white shadow">
                {notificationsCount > 99 ? "99+" : notificationsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-border bg-card shadow-xl z-50 overflow-hidden">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <p className="text-xs font-bold text-foreground">
                  Pharmacy Notifications ({notificationsCount} unread)
                </p>
                {notificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllReadMut.mutate()}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" /> Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-border">
                {(notifData?.data || []).length === 0 ? (
                  <p className="p-4 text-xs text-muted">No notifications yet.</p>
                ) : (
                  (notifData?.data || []).slice(0, 15).map((n: any, idx: number) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (!n.isRead) markReadMut.mutate(n.id);
                        setNotifOpen(false);
                        router.push("/merchant/orders");
                      }}
                      className={`w-full text-left p-3.5 transition hover:bg-surface cursor-pointer ${
                        n.isRead ? "opacity-75" : "bg-primary/5"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-foreground">
                          #{idx + 1} • {n.title}
                        </p>
                        {!n.isRead && <span className="h-2 w-2 rounded-full bg-red-600 shrink-0" />}
                      </div>
                      <p className="mt-1 text-[11px] text-muted">{n.message}</p>
                      <p className="mt-1 text-[10px] text-muted">{formatDateTimeDDMMYY(n.createdAt)}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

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
              <span className="flex h-full w-full items-center justify-center text-sm font-semibold text-success">
                {user?.name?.charAt(0) ?? "M"}
              </span>
            )}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-semibold text-foreground">
              {user?.name ?? "Merchant"}
            </p>
            <p className="text-xs text-muted">{t("roles.merchant")}</p>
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
