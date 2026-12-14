"use client";

import {
  DollarSign,
  FileText,
  ShoppingBag,
  Store,
} from "lucide-react";
import { StatCard, StatCardSkeleton } from "@/components/common";
import { useAdminStats } from "@/hooks/use-admin";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/i18n";
import type { TrendStat } from "@/types";

const STAT_LABEL_KEYS: Record<string, TranslationKey> = {
  "Total Orders": "stats.totalOrders",
  "Active Stores": "stats.activeStores",
  "Pending Prescriptions": "stats.pendingPrescriptions",
  Revenue: "stats.revenue",
};

export function AdminStatsCards() {
  const { data, isLoading } = useAdminStats();
  const { t } = useTranslation();

  if (isLoading || !data) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const defaultStats: TrendStat[] = [
    data.totalOrders ?? {
      label: "Total Orders",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "teal",
    },
    data.activeStores ?? {
      label: "Active Stores",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "blue",
    },
    data.pendingPrescriptions ?? {
      label: "Pending Prescriptions",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "orange",
    },
    data.revenue ?? {
      label: "Revenue",
      value: "₹0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "purple",
    },
  ];

  const icons = [
    <ShoppingBag key="orders" className="h-5 w-5" />,
    <Store key="stores" className="h-5 w-5" />,
    <FileText key="rx" className="h-5 w-5" />,
    <DollarSign key="revenue" className="h-5 w-5" />,
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {defaultStats.map((stat, i) => {
        if (!stat) return null;
        const labelText = stat.label ? t(STAT_LABEL_KEYS[stat.label] ?? (stat.label as any)) : "";
        return (
          <StatCard
            key={stat.label || i}
            stat={{
              ...stat,
              label: labelText,
            }}
            icon={icons[i]}
            layout="admin"
          />
        );
      })}
    </div>
  );
}
