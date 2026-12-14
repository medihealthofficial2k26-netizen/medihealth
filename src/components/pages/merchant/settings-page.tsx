"use client";

import { useState } from "react";
import { Bell, Save, Store } from "lucide-react";
import {
  Button,
  DataCard,
  DataCardHeader,
  Input,
  PageHeader,
  Skeleton,
  StatusBadge,
} from "@/components/common";
import { useMerchantSettings, useUpdateMerchantSettings } from "@/hooks/use-merchant";

export function MerchantSettingsPage() {
  const { data, isLoading } = useMerchantSettings();
  const updateMutation = useUpdateMerchantSettings();
  const [form, setForm] = useState<typeof data | null>(null);

  const settings = form ?? data;

  if (isLoading || !settings) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Pharmacy profile and preferences"
        actions={
          <Button className="bg-emerald-700 hover:bg-emerald-800" onClick={() => updateMutation.mutate(settings)} loading={updateMutation.isPending}>
            <Save className="h-4 w-4" />Save Changes
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <DataCard>
          <DataCardHeader title="Pharmacy Profile" icon={<Store className="h-4 w-4" />} />
          <div className="space-y-4 p-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Pharmacy Name</label>
              <Input value={settings.pharmacyName} onChange={(e) => setForm({ ...settings, pharmacyName: e.target.value })} />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Owner Name</label>
              <Input value={settings.ownerName} onChange={(e) => setForm({ ...settings, ownerName: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Email</label>
                <Input value={settings.email} onChange={(e) => setForm({ ...settings, email: e.target.value })} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Phone</label>
                <Input value={settings.phone} onChange={(e) => setForm({ ...settings, phone: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-muted">Address</label>
              <Input value={settings.address} onChange={(e) => setForm({ ...settings, address: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">License</label>
                <Input value={settings.license} onChange={(e) => setForm({ ...settings, license: e.target.value })} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">GST Number</label>
                <Input value={settings.gstNumber} onChange={(e) => setForm({ ...settings, gstNumber: e.target.value })} />
              </div>
            </div>
            <label className="flex items-center justify-between rounded-xl border border-border p-4">
              <div>
                <p className="text-sm font-medium text-foreground">Online Status</p>
                <p className="text-xs text-muted">Accept orders from customers</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={settings.isOnline ? "online" : "inactive"} />
                <input type="checkbox" checked={settings.isOnline} onChange={(e) => setForm({ ...settings, isOnline: e.target.checked })} className="h-4 w-4 rounded accent-emerald-600" />
              </div>
            </label>
          </div>
        </DataCard>

        <div className="space-y-6">
          <DataCard>
            <DataCardHeader title="Operating Hours" icon={<Store className="h-4 w-4" />} />
            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Opening Hours</label>
                <Input value={settings.openingHours} onChange={(e) => setForm({ ...settings, openingHours: e.target.value })} />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Delivery Radius (km)</label>
                <Input type="number" value={settings.deliveryRadius} onChange={(e) => setForm({ ...settings, deliveryRadius: Number(e.target.value) })} />
              </div>
            </div>
          </DataCard>

          <DataCard>
            <DataCardHeader title="Notifications" icon={<Bell className="h-4 w-4" />} />
            <div className="space-y-3 p-5">
              {(["newOrders", "lowStock", "prescriptions", "margSync"] as const).map((key) => (
                <label key={key} className="flex items-center justify-between rounded-xl border border-border p-4">
                  <span className="text-sm font-medium text-foreground">
                    {key === "newOrders" ? "New Orders" : key === "lowStock" ? "Low Stock Alerts" : key === "prescriptions" ? "Prescriptions" : "Marg Sync"}
                  </span>
                  <input
                    type="checkbox"
                    checked={settings.notifications[key]}
                    onChange={(e) => setForm({ ...settings, notifications: { ...settings.notifications, [key]: e.target.checked } })}
                    className="h-4 w-4 rounded accent-emerald-600"
                  />
                </label>
              ))}
            </div>
          </DataCard>
        </div>
      </div>
    </div>
  );
}
