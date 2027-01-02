"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Download, ShoppingCart, Send, AlertTriangle, X } from "lucide-react";
import { toast } from "sonner";
import {
  Button,
  DataCard,
  DataCardHeader,
  FilterTabs,
  Input,
  PageHeader,
  Pagination,
  SearchToolbar,
  StatusBadge,
  TableRowSkeleton,
} from "@/components/common";
import { useAdminOrders, useDeliveryAgents } from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import { adminService } from "@/services/admin.service";
import { formatCurrency, formatDateTimeDDMMYY } from "@/lib/utils";

const TABS = [
  { label: "All", value: "all" },
  { label: "Pending Admin Routing", value: "pending_admin_routing" },
  { label: "Forwarded to Pharmacy", value: "forwarded_to_pharmacy" },
  { label: "Ready for Pickup", value: "ready_for_pickup" },
  { label: "Out for Delivery", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
];

export function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useAdminOrders(params);
  const { data: deliveryAgents = [] } = useDeliveryAgents();

  const { data: unavailableRequests } = useQuery({
    queryKey: ["admin", "unavailable-requests"],
    queryFn: () => adminService.getUnavailableRequests(),
    retry: false,
  });

  const [forwardingOrder, setForwardingOrder] = useState<any>(null);
  const [nearbyStores, setNearbyStores] = useState<any[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState("");
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [deliveryAgentName, setDeliveryAgentName] = useState("");
  const [deliveryAgentPhone, setDeliveryAgentPhone] = useState("");

  const forwardMutation = useMutation({
    mutationFn: () =>
      adminService.forwardOrder(forwardingOrder.id, {
        storeId: selectedStoreId,
        deliveryAgentId: selectedAgentId || undefined,
        deliveryAgentName: deliveryAgentName || undefined,
        deliveryAgentPhone: deliveryAgentPhone || undefined,
      }),
    onSuccess: (res: any) => {
      toast.success(res.message || "Order forwarded to pharmacy and delivery notified!");
      setForwardingOrder(null);
      queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error("Failed to forward order"),
  });

  const openForwardModal = async (order: any) => {
    setForwardingOrder(order);
    const defaultAgent = deliveryAgents[0];
    setSelectedAgentId(defaultAgent?.id || "");
    setDeliveryAgentName(defaultAgent?.name || "");
    setDeliveryAgentPhone(defaultAgent?.phone || "");
    try {
      const stores = await adminService.getNearbyPharmaciesForOrder(order.id);
      setNearbyStores(stores);
      if (stores?.[0]?.id) setSelectedStoreId(order.storeId || stores[0].id);
    } catch {
      setNearbyStores([]);
    }
  };

  const resolveUnavailableMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      adminService.updateUnavailableRequestStatus(id, status),
    onSuccess: () => {
      toast.success("Request updated");
      queryClient.invalidateQueries({ queryKey: ["admin", "unavailable-requests"] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders & Admin Routing"
        description="Available medicine orders arrive here first. Forward to nearest pharmacy (hidden from customer) & notify delivery partner."
        actions={<Button variant="outline"><Download className="h-4 w-4" />Export</Button>}
      />

      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />

      <DataCard>
        <DataCardHeader title="All Orders" description={`${data?.meta.total ?? 0} orders`} icon={<ShoppingCart className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search orders, customers, stores..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Customer</th>
                <th className="px-5 py-3 font-medium">Assigned Pharmacy</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Invoice</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Admin Routing</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={8} />)}
              {!isLoading && data?.data.map((order: any) => (
                <tr key={order.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4">
                    <p className="font-medium text-primary">{order.orderNumber}</p>
                    <p className="text-[11px] text-muted">{formatDateTimeDDMMYY(order.createdAt)}</p>
                  </td>
                  <td className="px-5 py-4">
                    <p className="text-foreground font-medium">{order.customerName}</p>
                    <p className="text-xs text-muted">{order.patientPhone || "—"}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">{order.storeName}</td>
                  <td className="px-5 py-4 text-muted">{order.itemsCount}</td>
                  <td className="px-5 py-4 font-medium">{formatCurrency(order.total, "INR")}</td>
                  <td className="px-5 py-4 text-xs text-muted">{order.invoiceNumber || "Pending Pharmacy Bill"}</td>
                  <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-5 py-4">
                    <Button size="sm" variant="outline" onClick={() => openForwardModal(order)}>
                      <Send className="h-3.5 w-3.5 mr-1" />
                      {order.status === "pending_admin_routing" ? "Forward & Notify" : "Re-route"}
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

      {/* Unavailable Medicine Requests ("Order Now" from users) */}
      <DataCard>
        <DataCardHeader
          title='Unavailable Medicine "Order Now" Requests'
          description="Requests submitted when medicine was unavailable within 10km"
          icon={<AlertTriangle className="h-4 w-4 text-amber-500" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Medicine</th>
                <th className="px-5 py-3 font-medium">Qty</th>
                <th className="px-5 py-3 font-medium">Patient</th>
                <th className="px-5 py-3 font-medium">Address</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(unavailableRequests || []).length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-6 text-center text-xs text-muted">
                    No unavailable medicine requests yet.
                  </td>
                </tr>
              )}
              {(unavailableRequests || []).map((reqItem: any) => (
                <tr key={reqItem.id}>
                  <td className="px-5 py-3 font-semibold text-foreground">{reqItem.medicineName}</td>
                  <td className="px-5 py-3">{reqItem.quantity}</td>
                  <td className="px-5 py-3">
                    <p>{reqItem.patientName}</p>
                    <p className="text-xs text-muted">{reqItem.patientPhone}</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-muted">{reqItem.address || "—"}</td>
                  <td className="px-5 py-3"><StatusBadge status={reqItem.status?.toLowerCase() || "pending"} /></td>
                  <td className="px-5 py-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => resolveUnavailableMutation.mutate({ id: reqItem.id, status: "SOURCED" })}>
                      Mark Sourced
                    </Button>
                    <Button size="sm" onClick={() => resolveUnavailableMutation.mutate({ id: reqItem.id, status: "COMPLETED" })}>
                      Complete
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>

      {/* Forward Order Modal */}
      {forwardingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Forward Order {forwardingOrder.orderNumber}</h3>
              <button onClick={() => setForwardingOrder(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-xs text-muted">
              Select the nearest partner pharmacy within 10km. The pharmacy will prepare the medicines and generate a bill in its own name with {forwardingOrder.customerName}&apos;s details.
            </p>

            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Nearest Partner Pharmacy</label>
              <select
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                value={selectedStoreId}
                onChange={(e) => setSelectedStoreId(e.target.value)}
              >
                {nearbyStores.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.city}) {s.distanceKm !== undefined ? `• ${s.distanceKm} km` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-muted">Assign Registered Delivery Boy</label>
              <select
                className="w-full rounded-xl border border-border bg-surface px-3 py-2 text-sm"
                value={selectedAgentId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedAgentId(id);
                  const found = deliveryAgents.find((a) => a.id === id);
                  if (found) {
                    setDeliveryAgentName(found.name);
                    setDeliveryAgentPhone(found.phone);
                  }
                }}
              >
                <option value="">Optional — select delivery boy later</option>
                {deliveryAgents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.phone}) · {a.vehicleType} · {a.status}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Delivery Person Name</label>
                <Input placeholder="Optional rider name" value={deliveryAgentName} onChange={(e) => setDeliveryAgentName(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Delivery Phone</label>
                <Input placeholder="Optional rider phone" value={deliveryAgentPhone} onChange={(e) => setDeliveryAgentPhone(e.target.value)} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setForwardingOrder(null)}>Cancel</Button>
              <Button onClick={() => forwardMutation.mutate()} loading={forwardMutation.isPending} disabled={!selectedStoreId}>
                Forward Order &amp; Notify Delivery
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
