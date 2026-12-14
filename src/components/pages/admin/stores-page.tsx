"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Store, FileText, Check, X } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DataCard,
  DataCardHeader,
  FilterTabs,
  PageHeader,
  Pagination,
  SearchToolbar,
  StatusBadge,
  TableRowSkeleton,
} from "@/components/common";
import { useStores } from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import { adminService } from "@/services/admin.service";
import { formatCurrency, formatNumber } from "@/lib/utils";

const TABS = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Pending", value: "pending" },
  { label: "Suspended", value: "suspended" },
];

export function AdminStoresPage() {
  const queryClient = useQueryClient();
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useStores(params);

  const [inspectingStore, setInspectingStore] = useState<any>(null);
  const [storeDocs, setStoreDocs] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  const approveMutation = useMutation({
    mutationFn: (storeId: string) => adminService.approveStore(storeId),
    onSuccess: () => {
      toast.success("Store approved! Merchant now has full access.");
      setInspectingStore(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error("Failed to approve store"),
  });

  const rejectMutation = useMutation({
    mutationFn: (storeId: string) => adminService.rejectStore(storeId),
    onSuccess: () => {
      toast.success("Store rejected");
      setInspectingStore(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error("Failed to reject store"),
  });

  const handleInspectDocs = async (store: any) => {
    setInspectingStore(store);
    setLoadingDocs(true);
    try {
      const res = await adminService.getStoreDocuments(store.id);
      setStoreDocs(res.documents || []);
    } catch {
      setStoreDocs([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stores"
        description="Manage pharmacy stores, review uploaded verification documents, and approve access"
        actions={<Button><Plus className="h-4 w-4" />Add Store</Button>}
      />

      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />

      <DataCard>
        <DataCardHeader
          title="All Stores"
          description={`${data?.meta.total ?? 0} stores registered`}
          icon={<Store className="h-4 w-4" />}
        />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search stores, owners, cities..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm text-foreground">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Store</th>
                <th className="px-5 py-3 font-medium">Owner</th>
                <th className="px-5 py-3 font-medium">Location</th>
                <th className="px-5 py-3 font-medium">Orders</th>
                <th className="px-5 py-3 font-medium">Revenue</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)}
              {!isLoading && data?.data.map((store) => (
                <tr key={store.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white" style={{ backgroundColor: store.logoColor }}>
                        {store.logoInitials}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{store.name}</p>
                        <p className="text-xs text-muted">{store.license}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-foreground">{store.ownerName}</p>
                    <p className="text-xs text-muted">{store.email}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">{store.city}, {store.state}</td>
                  <td className="px-5 py-4 font-medium text-foreground">{formatNumber(store.ordersCount)}</td>
                  <td className="px-5 py-4 font-medium text-foreground">{formatCurrency(store.revenue, "INR")}</td>
                  <td className="px-5 py-4"><StatusBadge status={store.storeStatus} /></td>
                  <td className="px-5 py-4 flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleInspectDocs(store)}>
                      <FileText className="h-3.5 w-3.5 mr-1" /> Docs &amp; Review
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} pageSize={data.meta.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </div>
        )}
      </DataCard>

      {/* Store Documents & Approval Modal */}
      {inspectingStore && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold">{inspectingStore.name}</h3>
                <p className="text-xs text-muted">License: {inspectingStore.license} • {inspectingStore.city}</p>
              </div>
              <button onClick={() => setInspectingStore(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto">
              <p className="text-xs font-bold uppercase text-muted">Uploaded Verification Documents</p>
              {loadingDocs && <p className="text-xs text-muted">Loading documents...</p>}
              {!loadingDocs && storeDocs.length === 0 && (
                <p className="text-xs text-muted">No documents uploaded yet by this pharmacy.</p>
              )}
              {storeDocs.map((d) => (
                <div key={d.id} className="rounded-xl border border-border bg-surface p-3 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-foreground">{d.documentType}</p>
                    <p className="text-muted truncate max-w-[260px]">{d.notes || d.documentUrl?.slice(0, 60)}</p>
                  </div>
                  <StatusBadge status={(d.verificationStatus || "pending").toLowerCase()} />
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-border">
              <Button variant="outline" onClick={() => rejectMutation.mutate(inspectingStore.id)} loading={rejectMutation.isPending}>
                <X className="h-4 w-4 mr-1" /> Reject
              </Button>
              <Button onClick={() => approveMutation.mutate(inspectingStore.id)} loading={approveMutation.isPending}>
                <Check className="h-4 w-4 mr-1" /> Approve Pharmacy
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
