"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Save,
  Server,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DataCard,
  DataCardHeader,
  PageHeader,
  Skeleton,
  StatusBadge,
} from "@/components/common";
import {
  useMargStatus,
  useSaveErpConfig,
  useSyncLogs,
  useTriggerSync,
} from "@/hooks/use-merchant";
import { useTranslation } from "@/hooks/use-translation";
import { cn } from "@/lib/utils";

const SOFTWARE_PRESETS = ["MARG", "TALLY", "PHARMARACK", "MEDIVISION", "LOCALPOS"];

function formatDateTime(iso?: string | null): string {
  if (!iso) return "Not synced yet";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function MerchantMargSyncPage() {
  const { t } = useTranslation();
  const { data: erpStatus, isLoading: statusLoading } = useMargStatus();
  const { data: logs, isLoading: logsLoading } = useSyncLogs();
  const syncMutation = useTriggerSync();
  const saveConfigMutation = useSaveErpConfig();

  const [softwareType, setSoftwareType] = useState("MARG");
  const [clientUser, setClientUser] = useState("");
  const [apiToken, setApiToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const [syncIntervalMinutes, setSyncIntervalMinutes] = useState(15);
  const [autoSyncEnabled, setAutoSyncEnabled] = useState(true);

  useEffect(() => {
    if (!erpStatus) return;
    setSoftwareType(erpStatus.softwareType || "ERP");
    setClientUser(erpStatus.clientUser || "");
    setSyncIntervalMinutes(erpStatus.syncIntervalMinutes ?? 15);
    setAutoSyncEnabled(Boolean(erpStatus.autoSyncEnabled));
  }, [erpStatus]);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedSoftware = softwareType.trim().toUpperCase();
    const cleanedUser = clientUser.trim();
    const cleanedToken = apiToken.trim();

    if (!cleanedSoftware) {
      toast.error("Please enter your billing or ERP software name");
      return;
    }
    if (!cleanedUser) {
      toast.error("Please enter the Software User / Client ID from your billing software");
      return;
    }
    if (!cleanedToken && !erpStatus?.hasToken) {
      toast.error("Please enter the API Token / Key from your billing software");
      return;
    }

    saveConfigMutation.mutate(
      {
        softwareType: cleanedSoftware,
        clientUser: cleanedUser,
        apiToken: cleanedToken || undefined,
        syncIntervalMinutes: Number(syncIntervalMinutes) || 15,
        autoSyncEnabled,
      },
      {
        onSuccess: () => {
          setApiToken("");
        },
      },
    );
  };

  const statusBadgeText = (() => {
    switch (erpStatus?.agentStatus) {
      case "CONNECTED":
        return t("merchant.margSync.connected");
      case "PAUSED":
        return "Paused";
      case "PENDING_APPROVAL":
        return "Pending Approval";
      default:
        return t("merchant.margSync.disconnected");
    }
  })();

  const activeSoftwareLabel = erpStatus?.softwareType || softwareType || "ERP";

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("merchant.margSync.title")}
        description={t("merchant.margSync.description")}
        actions={
          <Button
            className="bg-emerald-700 hover:bg-emerald-800"
            onClick={() => syncMutation.mutate()}
            loading={syncMutation.isPending}
          >
            <RefreshCw className="h-4 w-4" />
            Sync Now
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <DataCard className="lg:col-span-1">
          <div className="p-6">
            {statusLoading ? (
              <Skeleton className="h-56 w-full" />
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "h-3 w-3 rounded-full",
                        erpStatus?.connected
                          ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"
                          : erpStatus?.agentStatus === "PAUSED"
                            ? "bg-amber-400"
                            : "bg-red-400",
                      )}
                    />
                    <h3 className="text-lg font-semibold text-foreground">
                      {statusBadgeText}
                    </h3>
                  </div>
                  <StatusBadge status={erpStatus?.connected ? "Active" : "Inactive"} />
                </div>

                <p className="mt-2 text-sm text-muted">
                  {activeSoftwareLabel} Software Integration
                </p>

                <div className="mt-5 space-y-3 border-t border-border/60 pt-4 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Software</span>
                    <span className="font-semibold text-foreground">{activeSoftwareLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Client / User ID</span>
                    <span className="font-mono text-xs text-foreground">
                      {erpStatus?.clientUser || "Not configured"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">API Token</span>
                    <span className="font-mono text-xs text-foreground">
                      {erpStatus?.tokenPreview || (erpStatus?.hasToken ? "Configured" : "Not set")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">Indexed SKUs</span>
                    <span className="font-medium text-foreground">{erpStatus?.totalSkus ?? 0}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted">{t("merchant.margSync.lastSync")}</span>
                    <span className="text-right text-xs font-medium text-foreground">
                      {formatDateTime(erpStatus?.lastSync)}
                    </span>
                  </div>
                </div>

                <div className="mt-5 rounded-xl border border-border bg-background/60 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted">
                    Inbound Data Sync
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Uses the User ID &amp; API Token from your {activeSoftwareLabel} software to
                    pull stock and product updates into your store.
                  </p>
                </div>
              </>
            )}
          </div>
        </DataCard>

        <DataCard className="lg:col-span-2">
          <DataCardHeader
            title={t("merchant.margSync.syncConfig")}
            description={t("merchant.margSync.syncConfigDesc")}
            icon={<Server className="h-4 w-4 text-emerald-500" />}
          />
          <form onSubmit={handleSaveConfig} className="space-y-5 p-6 pt-0">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                Billing / ERP Software Name
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOFTWARE_PRESETS.map((preset) => {
                  const selected = softwareType.trim().toUpperCase() === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSoftwareType(preset)}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs font-semibold transition",
                        selected
                          ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                          : "border-border bg-background/50 text-muted hover:text-foreground",
                      )}
                    >
                      {preset}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={softwareType}
                onChange={(e) => setSoftwareType(e.target.value)}
                placeholder="Enter software name (e.g. MARG, TALLY, CUSTOM_POS)"
                maxLength={40}
                className="mt-2.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-emerald-500"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Software User / Client ID
                </label>
                <input
                  type="text"
                  value={clientUser}
                  onChange={(e) => setClientUser(e.target.value)}
                  placeholder="Enter user / client ID from your software"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Software API Token / Key
                </label>
                <div className="relative mt-1.5">
                  <input
                    type={showToken ? "text" : "password"}
                    value={apiToken}
                    onChange={(e) => setApiToken(e.target.value)}
                    placeholder={
                      erpStatus?.hasToken
                        ? `Saved (${erpStatus.tokenPreview || "configured"}) — enter new to update`
                        : "Enter API token / key from your billing software"
                    }
                    className="w-full rounded-xl border border-border bg-background py-2.5 pl-3.5 pr-10 text-sm font-mono text-foreground outline-none transition focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken((prev) => !prev)}
                    aria-label={showToken ? "Hide token" : "Show token"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground"
                  >
                    {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted">
                  Sync Interval (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={1440}
                  value={syncIntervalMinutes}
                  onChange={(e) => setSyncIntervalMinutes(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-emerald-500"
                />
              </div>

              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {t("merchant.margSync.autoSync")}
                    </p>
                    <p className="text-xs text-muted">
                      Keep connector active for scheduled syncs
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoSyncEnabled}
                    onChange={(e) => setAutoSyncEnabled(e.target.checked)}
                    className="h-4 w-4 accent-emerald-600"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-border/60 pt-4">
              <Button
                type="submit"
                className="bg-emerald-700 hover:bg-emerald-800"
                loading={saveConfigMutation.isPending}
              >
                <Save className="h-4 w-4" />
                Save Credentials & Settings
              </Button>
            </div>
          </form>
        </DataCard>
      </div>

      <DataCard>
        <DataCardHeader
          title={t("merchant.margSync.syncHistory")}
          description={t("merchant.margSync.syncHistoryDesc")}
          icon={<RefreshCw className="h-4 w-4 text-emerald-500" />}
        />
        {logsLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : !logs || logs.length === 0 ? (
          <div className="px-6 py-10 text-center text-sm text-muted">
            No synchronization runs recorded yet. Save your software credentials or click{" "}
            <span className="font-medium text-foreground">Sync Now</span> to run a sync.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {logs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
                <div className="flex items-center gap-4">
                  {log.status === "success" ? (
                    <CheckCircle className="h-5 w-5 shrink-0 text-emerald-500" />
                  ) : log.status === "partial" ? (
                    <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
                  ) : (
                    <XCircle className="h-5 w-5 shrink-0 text-red-500" />
                  )}
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {log.action || "Inventory Sync"}
                    </p>
                    <p className="text-xs text-muted">
                      {formatDateTime(log.timestamp)}
                      {log.message ? ` · ${log.message}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted">
                    {log.recordsAffected ?? 0} {t("merchant.margSync.recordsAffected")}
                  </span>
                  <StatusBadge status={log.rawStatus || log.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </DataCard>
    </div>
  );
}
