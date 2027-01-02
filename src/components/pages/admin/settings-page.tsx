"use client";

import { useState } from "react";
import { Bell, Landmark, Save, Server, Shield } from "lucide-react";
import {
  Button,
  DataCard,
  DataCardHeader,
  Input,
  PageHeader,
  Skeleton,
  StatusBadge,
} from "@/components/common";
import { usePlatformSettings, useUpdatePlatformSettings } from "@/hooks/use-admin";
import { cn } from "@/lib/utils";
import type { PlatformSettings } from "@/types";

export function AdminSettingsPage() {
  const { data, isLoading } = usePlatformSettings();
  const updateMutation = useUpdatePlatformSettings();
  const [form, setForm] = useState<PlatformSettings | null>(null);

  const rawSettings = form ?? data;

  const settings: PlatformSettings = {
    platformName: rawSettings?.platformName ?? "MediHealth Pharmacy Marketplace",
    supportEmail: rawSettings?.supportEmail ?? "support@medihealth.co.in",
    commissionRate: rawSettings?.commissionRate ?? 8.5,
    autoApproveStores: rawSettings?.autoApproveStores ?? false,
    maintenanceMode: rawSettings?.maintenanceMode ?? false,
    bankAccountHolder: rawSettings?.bankAccountHolder ?? "",
    bankName: rawSettings?.bankName ?? "",
    bankAccountNumber: rawSettings?.bankAccountNumber ?? "",
    ifscCode: rawSettings?.ifscCode ?? "",
    upiId: rawSettings?.upiId ?? "",
    notifications: {
      emailAlerts: rawSettings?.notifications?.emailAlerts ?? true,
      smsAlerts: rawSettings?.notifications?.smsAlerts ?? true,
      orderAlerts: rawSettings?.notifications?.orderAlerts ?? true,
    },
    services: rawSettings?.services ?? [
      { name: "API Gateway", status: "operational", uptime: "99.98%" },
      { name: "Payment Gateway", status: "operational", uptime: "99.95%" },
      { name: "SMS & Email Service", status: "operational", uptime: "99.90%" },
      { name: "Logistics Engine", status: "operational", uptime: "99.85%" },
      { name: "Marg ERP Sync", status: "operational", uptime: "99.80%" },
    ],
  };

  const handleSave = () => {
    updateMutation.mutate(settings);
  };

  if (isLoading && !data) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Platform configuration and system status"
        actions={
          <Button onClick={handleSave} loading={updateMutation.isPending}>
            <Save className="h-4 w-4" />Save Changes
          </Button>
        }
      />

      <DataCard>
        <DataCardHeader
          title="Platform Receiving Savings Bank Account & UPI"
          description="Set your Savings Bank Account & UPI ID to immediately receive customer payments for Medicine Orders & Doctor Booking Advance"
          icon={<Landmark className="h-4 w-4 text-primary" />}
        />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Account Holder Name</label>
            <Input
              placeholder="e.g. Subhajit Das"
              value={settings.bankAccountHolder || ""}
              onChange={(e) => setForm({ ...settings, bankAccountHolder: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Savings Bank Name</label>
            <Input
              placeholder="e.g. State Bank of India / HDFC"
              value={settings.bankName || ""}
              onChange={(e) => setForm({ ...settings, bankName: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Savings Account Number</label>
            <Input
              placeholder="Enter Bank Account Number"
              value={settings.bankAccountNumber || ""}
              onChange={(e) => setForm({ ...settings, bankAccountNumber: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">IFSC Code</label>
            <Input
              placeholder="e.g. SBIN0001234"
              value={settings.ifscCode || ""}
              onChange={(e) => setForm({ ...settings, ifscCode: e.target.value.toUpperCase() })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-muted">Receiving UPI ID (GPay / PhonePe / Paytm)</label>
            <Input
              placeholder="e.g. yourname@okicici or 98XXXXXXXX@ybl"
              value={settings.upiId || ""}
              onChange={(e) => setForm({ ...settings, upiId: e.target.value })}
            />
          </div>
        </div>
      </DataCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <DataCard>
          <DataCardHeader title="General Settings" description="Basic platform configuration" icon={<Shield className="h-4 w-4" />} />
          <div className="space-y-4 p-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Platform Name</label>
              <Input value={settings.platformName} onChange={(e) => setForm({ ...settings, platformName: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Support Email</label>
              <Input value={settings.supportEmail} onChange={(e) => setForm({ ...settings, supportEmail: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Commission Rate (%)</label>
              <Input type="number" value={settings.commissionRate} onChange={(e) => setForm({ ...settings, commissionRate: Number(e.target.value) })} />
            </div>
            <label className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium text-foreground">Auto-approve Stores</p>
                <p className="text-xs text-muted">Automatically approve new store registrations</p>
              </div>
              <input type="checkbox" checked={settings.autoApproveStores} onChange={(e) => setForm({ ...settings, autoApproveStores: e.target.checked })} className="h-4 w-4 rounded accent-primary" />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium text-foreground">Maintenance Mode</p>
                <p className="text-xs text-muted">Temporarily disable the platform</p>
              </div>
              <input type="checkbox" checked={settings.maintenanceMode} onChange={(e) => setForm({ ...settings, maintenanceMode: e.target.checked })} className="h-4 w-4 rounded accent-primary" />
            </label>
          </div>
        </DataCard>

        <DataCard>
          <DataCardHeader title="Notifications" description="Alert preferences" icon={<Bell className="h-4 w-4" />} />
          <div className="space-y-3 p-5">
            {(["emailAlerts", "smsAlerts", "orderAlerts"] as const).map((key) => (
              <label key={key} className="flex items-center justify-between rounded-xl border border-border p-4">
                <span className="text-sm font-medium text-foreground">
                  {key === "emailAlerts" ? "Email Alerts" : key === "smsAlerts" ? "SMS Alerts" : "Order Alerts"}
                </span>
                <input
                  type="checkbox"
                  checked={settings.notifications?.[key] ?? true}
                  onChange={(e) => setForm({ ...settings, notifications: { ...settings.notifications, [key]: e.target.checked } })}
                  className="h-4 w-4 rounded accent-primary"
                />
              </label>
            ))}
          </div>
        </DataCard>
      </div>

      <DataCard>
        <DataCardHeader title="System Status" description="Service health and uptime" icon={<Server className="h-4 w-4" />} />
        <div className="divide-y divide-border">
          {settings.services?.map((service) => (
            <div key={service.name} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <span className={cn(
                  "h-2.5 w-2.5 rounded-full",
                  service.status === "operational" && "bg-success",
                  service.status === "degraded" && "bg-warning",
                  service.status === "down" && "bg-danger",
                )} />
                <span className="font-medium text-foreground">{service.name}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted">Uptime: {service.uptime}</span>
                <StatusBadge status={service.status === "operational" ? "active" : service.status === "degraded" ? "pending" : "failed"} />
              </div>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
