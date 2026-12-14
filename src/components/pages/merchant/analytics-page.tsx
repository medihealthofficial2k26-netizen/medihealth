"use client";

import {
  AreaLineChart,
  DataCard,
  DataCardHeader,
  PageHeader,
  StatCard,
  StatCardSkeleton,
  StatusBarChart,
} from "@/components/common";
import { useAnalytics } from "@/hooks/use-merchant";
import { useTranslation } from "@/hooks/use-translation";
import type { TranslationKey } from "@/i18n";
import { formatCurrency } from "@/lib/utils";
import { BarChart3, TrendingUp } from "lucide-react";

const SUMMARY_LABEL_KEYS: Record<string, TranslationKey> = {
  "Total Revenue": "stats.totalRevenue",
  "Total Orders": "stats.totalOrders",
  "Avg Order Value": "stats.avgOrderValue",
  "Repeat Customers": "stats.repeatCustomers",
};

const STATUS_COLORS: Record<string, string> = {
  Delivered: "var(--success)",
  Processing: "var(--info)",
  Pending: "var(--warning)",
  Cancelled: "var(--danger)",
};

export function MerchantAnalyticsPage() {
  const { data, isLoading } = useAnalytics();
  const { t } = useTranslation();
  const summary = data?.summary ?? [];
  const monthlyRevenue = data?.monthlyRevenue ?? [];
  const ordersByStatus = data?.ordersByStatus ?? [];
  const topProducts = data?.topProducts ?? [];
  const totalTopRevenue = topProducts.reduce((s, p) => s + p.revenue, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("merchant.analytics.title")}
        description={t("merchant.analytics.description")}
      />

      {isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <StatCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summary.map((stat) => (
            <StatCard
              key={stat.label}
              layout="merchant"
              stat={{
                ...stat,
                label: SUMMARY_LABEL_KEYS[stat.label]
                  ? t(SUMMARY_LABEL_KEYS[stat.label])
                  : stat.label,
              }}
              icon={<TrendingUp className="h-5 w-5" />}
            />
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <DataCard>
          <DataCardHeader
            title={t("merchant.analytics.monthlyRevenue")}
            description={t("merchant.analytics.monthlyRevenueDesc")}
            icon={<BarChart3 className="h-4 w-4" />}
          />
          <div className="bg-card p-5">
            {data ? (
              <AreaLineChart
                data={monthlyRevenue.map((m) => ({
                  label: m.month,
                  value: m.revenue,
                }))}
                color="var(--success)"
              />
            ) : (
              <div className="h-48 animate-pulse rounded-lg bg-surface" />
            )}
          </div>
        </DataCard>

        <DataCard>
          <DataCardHeader
            title={t("merchant.analytics.ordersByStatus")}
            description={t("merchant.analytics.ordersByStatusDesc")}
            icon={<BarChart3 className="h-4 w-4" />}
          />
          <div className="bg-card p-5">
            {data ? (
              <StatusBarChart
                data={ordersByStatus.map((item) => ({
                  label: item.status,
                  count: item.count,
                  color: STATUS_COLORS[item.status] ?? item.color,
                }))}
              />
            ) : (
              <div className="h-48 animate-pulse rounded-lg bg-surface" />
            )}
          </div>
        </DataCard>
      </div>

      <DataCard>
        <DataCardHeader
          title={t("merchant.analytics.topProducts")}
          description={t("merchant.analytics.topProductsDesc")}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <div className="overflow-x-auto bg-card">
          <table className="w-full text-left text-sm text-foreground">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">#</th>
                <th className="px-5 py-3 font-medium">{t("merchant.analytics.product")}</th>
                <th className="px-5 py-3 font-medium">{t("merchant.analytics.unitsSold")}</th>
                <th className="px-5 py-3 font-medium">{t("stats.revenue")}</th>
                <th className="px-5 py-3 font-medium">{t("merchant.analytics.share")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {topProducts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-sm text-muted">
                    No product sales recorded yet.
                  </td>
                </tr>
              ) : (
                topProducts.map((product, index) => {
                  const share =
                    totalTopRevenue > 0
                      ? ((product.revenue / totalTopRevenue) * 100).toFixed(1)
                      : "0.0";
                  return (
                    <tr key={product.name} className="hover:bg-surface/50">
                      <td className="px-5 py-4 font-medium text-muted">{index + 1}</td>
                      <td className="px-5 py-4 font-medium text-foreground">{product.name}</td>
                      <td className="px-5 py-4 text-muted">{product.sold}</td>
                      <td className="px-5 py-4 font-medium">{formatCurrency(product.revenue, "INR")}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <div className="h-2 w-24 overflow-hidden rounded-full bg-background ring-1 ring-border">
                            <div
                              className="h-full rounded-full bg-success"
                              style={{ width: `${share}%` }}
                            />
                          </div>
                          <span className="text-xs text-muted">{share}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </DataCard>
    </div>
  );
}
