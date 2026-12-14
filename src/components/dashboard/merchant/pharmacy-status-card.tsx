"use client";

import { Badge } from "@/components/common";
import { useTranslation } from "@/hooks/use-translation";
import { useAuthStore } from "@/store/auth.store";

export function PharmacyStatusCard() {
  const user = useAuthStore((s) => s.user);
  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-danger-subtle">
        <span className="text-lg font-bold text-danger">A+</span>
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {user?.pharmacyName ?? "Apollo Pharmacy"}
        </p>
        <p className="text-xs text-muted">
          {user?.pharmacyLocation ?? "Kolkata"}
        </p>
      </div>
      <Badge variant="online" className="ml-2 shrink-0">
        <span className="mr-1 h-1.5 w-1.5 rounded-full bg-success" />
        {t("status.online")}
      </Badge>
    </div>
  );
}
