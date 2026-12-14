"use client";

import {
  AlertTriangle,
  FileText,
  IndianRupee,
  ShoppingBag,
} from "lucide-react";
import { StatCard, StatCardSkeleton } from "@/components/common";
import { useMerchantStats } from "@/hooks/use-merchant";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/i18n";
import type { TrendStat } from "@/types";

const STAT_LABEL_KEYS: Record<string, TranslationKey> = {
  "Today's Orders": "stats.todaysOrders",
  Revenue: "stats.revenue",
  "Pending Rx": "stats.pendingRx",
  "Low Stock": "stats.lowStock",
};

export function MerchantStatsCards() {
  const { data, isLoading } = useMerchantStats();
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
    data.todaysOrders ?? {
      label: "Today's Orders",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "teal",
    },
    data.revenue ?? {
      label: "Revenue",
      value: "₹0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "green",
    },
    data.pendingRx ?? {
      label: "Pending Rx",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "orange",
      linkLabel: "review",
    },
    data.lowStock ?? {
      label: "Low Stock",
      value: "0",
      changePercent: 0,
      changeLabel: "",
      sparkline: [10, 20, 30],
      variant: "red",
      linkLabel: "alerts",
    },
  ];

  const icons = [
    <ShoppingBag key="orders" className="h-5 w-5" />,
    <IndianRupee key="revenue" className="h-5 w-5" />,
    <FileText key="rx" className="h-5 w-5" />,
    <AlertTriangle key="stock" className="h-5 w-5" />,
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
              linkLabel: stat.linkLabel
                ? stat.label === "Pending Rx"
                  ? `${t("stats.requiresReview")} →`
                  : `${t("stats.viewAlerts")} →`
                : undefined,
            }}
            icon={icons[i]}
            layout="merchant"
          />
        );
      })}
    </div>
  );
}
