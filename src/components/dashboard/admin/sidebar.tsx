"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Store,
  Package,
  ShoppingCart,
  FileText,
  CreditCard,
  Truck,
  Users,
  Settings,
  ShieldCheck,
  Stethoscope,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSystemStatus } from "@/hooks/use-admin";
import { useTranslation } from "@/hooks/use-translation";

const NAV_ITEMS = [
  { labelKey: "nav.dashboard" as const, href: "/admin/dashboard", icon: LayoutDashboard },
  { labelKey: "nav.notifications" as const, href: "/admin/notifications", icon: Bell },
  { labelKey: "nav.healthcare" as const, href: "/admin/healthcare", icon: Stethoscope },
  { labelKey: "nav.stores" as const, href: "/admin/stores", icon: Store },
  { labelKey: "nav.catalog" as const, href: "/admin/catalog", icon: Package },
  { labelKey: "nav.orders" as const, href: "/admin/orders", icon: ShoppingCart },
  { labelKey: "nav.prescriptions" as const, href: "/admin/prescriptions", icon: FileText },
  { labelKey: "nav.payments" as const, href: "/admin/payments", icon: CreditCard },
  { labelKey: "nav.logistics" as const, href: "/admin/logistics", icon: Truck },
  { labelKey: "nav.users" as const, href: "/admin/users", icon: Users },
  { labelKey: "nav.settings" as const, href: "/admin/settings", icon: Settings },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { data: systemStatus } = useSystemStatus();
  const { t } = useTranslation();

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card">
      <div className="bg-primary px-5 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
              <path d="M12 2C8 2 5 5 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-4-3-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z" />
            </svg>
          </div>
          <div>
            <p className="text-base font-bold text-white">{t("brand.name")}</p>
            <p className="text-xs text-teal-100">{t("brand.adminTagline")}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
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
                  ? "bg-primary text-white shadow-sm"
                  : "text-muted hover:bg-surface hover:text-foreground",
              )}
            >
              <Icon className="h-5 w-5" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <div className="rounded-2xl bg-info-subtle p-4">
          <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-info/10 text-info">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <p className="text-xs leading-relaxed text-foreground">
            {systemStatus?.message ?? t("system.operational")}
          </p>
          <Link
            href="/admin/settings"
            className="mt-2 inline-block text-xs font-semibold text-primary hover:underline"
          >
            {t("system.viewStatus")} →
          </Link>
        </div>
      </div>
    </aside>
  );
}
