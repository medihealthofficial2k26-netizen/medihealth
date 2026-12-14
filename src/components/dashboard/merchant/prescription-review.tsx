"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Expand,
  Info,
  Minus,
  Pill,
  Plus,
  X,
} from "lucide-react";
import { Badge, Button, Skeleton } from "@/components/common";
import {
  useApprovePrescription,
  useLatestPrescription,
  useRejectPrescription,
} from "@/hooks/use-merchant";
import { useTranslation } from "@/hooks/use-translation";
import { formatCurrency } from "@/lib/utils";

export function PrescriptionReview() {
  const { data, isLoading } = useLatestPrescription();
  const approveMutation = useApprovePrescription();
  const rejectMutation = useRejectPrescription();
  const [zoom, setZoom] = useState(100);
  const { t } = useTranslation();

  if (isLoading || !data) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <Skeleton className="mb-4 h-6 w-48" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <div className="space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  const items = Array.isArray(data.items) ? data.items : [];
  const totalAmount =
    typeof data.totalAmount === "number"
      ? data.totalAmount
      : items.reduce((sum, item) => sum + (Number(item.price) || 0), 0);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-base font-semibold text-foreground">
            {t("merchant.dashboard.prescriptionReview")}
          </h2>
          {data.isNew && <Badge variant="new">New</Badge>}
        </div>
        <Link href="/merchant/prescriptions" className="text-sm font-medium text-info hover:underline">
          {t("common.viewAll")} →
        </Link>
      </div>

      <div className="border-b border-border px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-surface px-2.5 py-1 text-xs font-medium text-foreground">
            {data.prescriptionNumber || data.id}
          </span>
          <span className="rounded-lg bg-surface px-2.5 py-1 text-xs text-muted">
            {data.patientName}
          </span>
          {data.time && (
            <span className="rounded-lg bg-surface px-2.5 py-1 text-xs text-muted">
              {data.time}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-b border-border p-5 lg:border-b-0 lg:border-r">
          <div className="overflow-hidden rounded-xl border border-border bg-rx-paper">
            <div
              className="flex min-h-[340px] flex-col p-6 transition-transform origin-top"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <p className="text-center text-sm font-semibold text-slate-800 dark:text-slate-100">
                Dr. S. K. Verma
              </p>
              <p className="text-center text-xs text-slate-600 dark:text-slate-300">
                MBBS, MD — General Physician
              </p>
              <div className="my-3 border-t border-dashed border-slate-300 dark:border-slate-600" />
              <p className="font-serif text-lg text-slate-800 dark:text-slate-100">Rx</p>
              <div className="mt-3 space-y-2 font-serif text-sm italic text-slate-700 dark:text-slate-200">
                <p>1. Tab. Paracetamol 650mg</p>
                <p className="pl-4 text-xs not-italic text-slate-600 dark:text-slate-300">
                  1-1-1 × 5 days — After food
                </p>
                <p>2. Tab. Crocin 650</p>
                <p className="pl-4 text-xs not-italic text-slate-600 dark:text-slate-300">
                  1-0-1 × 3 days — After food
                </p>
              </div>
              <p className="mt-auto pt-6 text-right text-xs text-slate-600 dark:text-slate-300">
                Patient: {data.patientName}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-center gap-1 rounded-full border border-border bg-card px-2 py-1">
            <button type="button" className="rounded-full p-1.5 hover:bg-surface-hover" onClick={() => setZoom((z) => Math.max(75, z - 25))} aria-label="Zoom out">
              <Minus className="h-3.5 w-3.5 text-foreground" />
            </button>
            <span className="min-w-10 text-center text-xs font-medium text-muted">{zoom}%</span>
            <button type="button" className="rounded-full p-1.5 hover:bg-surface-hover" onClick={() => setZoom((z) => Math.min(150, z + 25))} aria-label="Zoom in">
              <Plus className="h-3.5 w-3.5 text-foreground" />
            </button>
            <button type="button" className="rounded-full p-1.5 hover:bg-surface-hover" onClick={() => setZoom(100)} aria-label="Reset zoom">
              <Expand className="h-3.5 w-3.5 text-foreground" />
            </button>
          </div>
        </div>

        <div className="flex flex-col p-5">
          <h3 className="mb-4 text-sm font-semibold text-foreground">
            {t("merchant.dashboard.orderItems")} ({items.length})
          </h3>

          <div className="flex-1 space-y-3">
            {items.map((item, index) => {
              const itemName = item.name || (item as { medicineName?: string }).medicineName || `Item #${index + 1}`;
              return (
                <div
                  key={item.id ?? `${itemName}-${index}`}
                  className="flex items-center gap-3 rounded-xl border border-border bg-surface/40 p-3"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-merchant-accent/10 text-merchant-accent">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{itemName}</p>
                    <span className="mt-1 inline-flex rounded-md bg-merchant-accent px-2 py-0.5 text-[10px] font-medium text-white">
                      {item.dosage}
                    </span>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted">Qty: {item.quantity}</p>
                    <p className="text-sm font-semibold text-foreground">{formatCurrency(item.price, "INR")}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-info/20 bg-info-subtle px-3 py-2.5 text-sm text-info">
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{t("merchant.dashboard.ensureMatch")}</p>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <p className="text-sm text-muted">{t("merchant.dashboard.totalAmount")}</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(totalAmount, "INR")}</p>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <Button
              variant="success"
              size="lg"
              className="bg-merchant-accent hover:bg-merchant-accent/90"
              loading={approveMutation.isPending}
              onClick={() => approveMutation.mutate(data.id)}
            >
              <Check className="h-4 w-4" />
              {t("merchant.dashboard.approveRx")}
            </Button>
            <Button variant="danger-outline" size="lg" loading={rejectMutation.isPending} onClick={() => rejectMutation.mutate(data.id)}>
              <X className="h-4 w-4" />
              {t("merchant.dashboard.rejectRx")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
