import { cn } from "@/lib/utils";
import { Sparkline } from "./sparkline";
import type { TrendStat } from "@/types";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

const VARIANT_STYLES = {
  teal: {
    iconBg: "bg-primary-subtle text-primary",
    accent: "border-t-primary",
    spark: "var(--primary)",
    trend: "text-success",
  },
  blue: {
    iconBg: "bg-info-subtle text-info",
    accent: "border-t-info",
    spark: "var(--info)",
    trend: "text-success",
  },
  orange: {
    iconBg: "bg-warning-subtle text-warning",
    accent: "border-t-warning",
    spark: "var(--warning)",
    trend: "text-warning",
  },
  purple: {
    iconBg: "bg-purple-50 text-purple-600 dark:bg-purple-950/40 dark:text-purple-300",
    accent: "border-t-purple",
    spark: "var(--purple)",
    trend: "text-success",
  },
  green: {
    iconBg: "bg-primary-subtle text-success",
    accent: "border-t-success",
    spark: "var(--success)",
    trend: "text-success",
  },
  red: {
    iconBg: "bg-danger-subtle text-danger",
    accent: "border-t-danger",
    spark: "var(--danger)",
    trend: "text-danger",
  },
} as const;

interface StatCardProps {
  stat: TrendStat;
  icon: React.ReactNode;
  className?: string;
  layout?: "admin" | "merchant";
}

export function StatCard({ stat, icon, className, layout = "admin" }: StatCardProps) {
  const styles = VARIANT_STYLES[stat.variant];

  return (
    <div
      className={cn(
        "rounded-2xl border border-border bg-card shadow-sm transition hover:shadow-md",
        layout === "merchant" ? "border-t-4 p-5" : "p-5",
        layout === "merchant" && styles.accent,
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">{stat.label}</p>
          <p className="mt-1 truncate text-2xl font-bold tracking-tight text-foreground">
            {stat.value}
          </p>

          {stat.linkLabel && stat.href ? (
            <Link
              href={stat.href}
              className="mt-2 inline-flex text-sm font-medium text-info hover:underline"
            >
              {stat.linkLabel}
            </Link>
          ) : (
            <p className={cn("mt-2 flex items-center gap-1 text-xs font-medium", styles.trend)}>
              <ArrowUpRight className="h-3.5 w-3.5" />
              ↑ {stat.changePercent}% {stat.changeLabel}
            </p>
          )}
        </div>

        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            styles.iconBg,
          )}
        >
          {icon}
        </div>
      </div>

      {stat.sparkline.length > 0 && (
        <div className="mt-4 h-10 overflow-hidden rounded-lg bg-transparent">
          <Sparkline data={stat.sparkline} color={styles.spark} />
        </div>
      )}
    </div>
  );
}
