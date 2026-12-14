"use client";

import Link from "next/link";
import { Package, Plus, Upload } from "lucide-react";
import { getGreeting } from "@/lib/utils";
import { useAuthStore } from "@/store/auth.store";
import { Button } from "@/components/common";
import { MerchantStatsCards } from "@/components/dashboard/merchant/stats-cards";
import { PharmacyStatusCard } from "@/components/dashboard/merchant/pharmacy-status-card";
import { PrescriptionReview } from "@/components/dashboard/merchant/prescription-review";
import { useTranslation } from "@/hooks/use-translation";

export default function MerchantDashboardPage() {
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.split(" ")[0] ?? "Merchant";
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {getGreeting()}, {firstName} 👋
          </h1>
          <p className="mt-1 text-sm text-muted">
            {t("merchant.dashboard.subtitle")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/merchant/inventory">
            <Button className="bg-emerald-700 hover:bg-emerald-800">
              <Package className="h-4 w-4" />
              Manage Inventory (Add / Upload Excel)
            </Button>
          </Link>
          <PharmacyStatusCard />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-5 py-3.5">
        <div className="flex items-center gap-3 text-sm">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/15 text-emerald-700">
            <Upload className="h-4 w-4" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Add Medicines, Quantities & Images</p>
            <p className="text-xs text-muted">
              Go to Inventory to add items manually or download the Excel template and bulk upload.
            </p>
          </div>
        </div>
        <Link href="/merchant/inventory">
          <Button size="sm" variant="outline">
            <Plus className="h-4 w-4" />
            Open Inventory
          </Button>
        </Link>
      </div>

      <MerchantStatsCards />
      <PrescriptionReview />
    </div>
  );
}
