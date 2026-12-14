"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { /* Bell, */ ChevronDown, LogOut, Menu /* , Search */ } from "lucide-react";
import { toast } from "sonner";
import { /* Input, */ PreferenceControls } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/store/auth.store";
import { useUiStore } from "@/store/ui.store";
import { httpClient } from "@/lib/http-client";

export function MerchantHeader() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  // const notificationsCount = 3;
  const { t } = useTranslation();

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

        {/* <div className="w-full max-w-xl">
          <Input
            placeholder={t("search.merchant")}
            leftIcon={<Search className="h-4 w-4" />}
            rightElement={
              <kbd className="rounded-md border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted">
                Ctrl + K
              </kbd>
            }
          />
        </div> */}
      </div>

      <div className="flex items-center gap-3">
        <PreferenceControls />

        {/* <button
          type="button"
          className="relative rounded-full p-2 text-muted transition hover:bg-surface hover:text-foreground"
          aria-label={t("common.notifications")}
        >
          <Bell className="h-5 w-5" />
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
            {notificationsCount}
          </span>
        </button> */}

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
