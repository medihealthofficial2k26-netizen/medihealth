"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  FileText,
  RefreshCw,
  Truck,
  Settings,
  BarChart3,
  CheckCircle2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useMargStatus } from "@/hooks/use-merchant";
import { useTranslation } from "@/hooks/use-translation";

const NAV_ITEMS = [
  { labelKey: "nav.dashboard" as const, href: "/merchant/dashboard", icon: LayoutDashboard },
  { labelKey: "nav.orders" as const, href: "/merchant/orders", icon: ShoppingCart },
  { labelKey: "nav.inventory" as const, href: "/merchant/inventory", icon: Package },
  { labelKey: "nav.prescriptions" as const, href: "/merchant/prescriptions", icon: FileText },
  { labelKey: "nav.margSync" as const, href: "/merchant/marg-sync", icon: RefreshCw },
  { labelKey: "nav.delivery" as const, href: "/merchant/delivery", icon: Truck },
  { labelKey: "nav.settings" as const, href: "/merchant/settings", icon: Settings },
  { labelKey: "nav.analytics" as const, href: "/merchant/analytics", icon: BarChart3 },
];

export function MerchantSidebar() {
  const pathname = usePathname();
  const { data: margStatus } = useMargStatus();
  const { t } = useTranslation();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-merchant-sidebar text-white">
      <div className="px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
              <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
            </svg>
          </div>
          <div>
            <p className="text-base font-bold text-white">{t("brand.name")}</p>
            <p className="text-xs text-emerald-100">{t("brand.merchantTagline")}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-merchant-accent text-white shadow-sm"
                  : "text-white/70 hover:bg-white/10 hover:text-white",
              )}
            >
              <Icon className="h-5 w-5" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="p-4">
        <div className="rounded-2xl bg-black/25 p-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                margStatus?.connected
                  ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                  : "bg-red-400",
              )}
            />
            <p className="text-sm font-semibold">
              {margStatus?.softwareType
                ? `${margStatus.softwareType} ${margStatus.connected ? t("merchant.margSync.connected") : t("merchant.margSync.disconnected")}`
                : margStatus?.connected
                  ? t("system.margConnected")
                  : t("system.margOffline")}
            </p>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-white/60">
            <CheckCircle2 className="h-3 w-3" />
            {t("system.lastSync")}:{" "}
            {margStatus?.lastSync
              ? new Date(margStatus.lastSync).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "—"}
          </p>
          <p className="mt-2 text-[10px] font-medium text-white/40">
            {margStatus?.version ?? "ERP Bridge"} • {margStatus?.totalSkus ?? 0} SKUs
          </p>
        </div>
      </div>
    </aside>
  );
}
