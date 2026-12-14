"use client";

import { Calendar } from "lucide-react";
import { Button } from "@/components/common";
import { AdminStatsCards } from "@/components/dashboard/admin/stats-cards";
import { PendingStoresTable } from "@/components/dashboard/admin/pending-stores-table";
import { useTranslation } from "@/hooks/use-translation";

export default function AdminDashboardPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {t("admin.dashboard.welcome")} 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t("admin.dashboard.subtitle")}
          </p>
        </div>

        <Button variant="outline" size="sm" className="w-fit bg-card">
          <Calendar className="h-4 w-4 text-muted" />
          {t("admin.dashboard.dateRange")}
        </Button>
      </div>

      <AdminStatsCards />
      <PendingStoresTable />
    </div>
  );
}
