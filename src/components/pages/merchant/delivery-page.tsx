"use client";

import { useState } from "react";
import { Bike, MapPin, Phone, Plus, Truck, UserPlus, X } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  DataCard,
  DataCardHeader,
  FilterTabs,
  Input,
  ListRowSkeleton,
  PageHeader,
  Pagination,
  SearchToolbar,
  StatusBadge,
} from "@/components/common";
import {
  useCreateMerchantDeliveryAgent,
  useDeliveries,
  useDispatchDelivery,
  useMerchantDeliveryAgents,
} from "@/hooks/use-merchant";
import { useListPage } from "@/hooks/use-list-page";
import type { DeliveryShipment } from "@/types";

const TABS = [
  { label: "All", value: "all" },
  { label: "Awaiting Rider", value: "unassigned" },
  { label: "Assigned", value: "assigned" },
  { label: "Picked Up", value: "picked_up" },
  { label: "In Transit", value: "in_transit" },
  { label: "Delivered", value: "delivered" },
];

const INITIAL_RIDER_FORM = {
  name: "",
  phone: "",
  email: "",
  password: "",
  vehicleType: "MOTORCYCLE",
  vehicleNumber: "",
  drivingLicenseNumber: "",
};

export function MerchantDeliveryPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useDeliveries(params);
  const { data: agents = [], isLoading: agentsLoading } = useMerchantDeliveryAgents();
  const createAgentMutation = useCreateMerchantDeliveryAgent();
  const dispatchMutation = useDispatchDelivery();

  const [showAddRiderModal, setShowAddRiderModal] = useState(false);
  const [riderForm, setRiderForm] = useState(INITIAL_RIDER_FORM);

  const [dispatchingDelivery, setDispatchingDelivery] = useState<DeliveryShipment | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState("");
  const [markOutForDelivery, setMarkOutForDelivery] = useState(true);

  const handleCreateRider = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!riderForm.name.trim() || !riderForm.phone.trim() || !riderForm.password.trim()) {
      toast.error("Name, phone number, and password are required");
      return;
    }
    await createAgentMutation.mutateAsync({
      name: riderForm.name.trim(),
      phone: riderForm.phone.trim(),
      email: riderForm.email.trim() || undefined,
      password: riderForm.password.trim(),
      vehicleType: riderForm.vehicleType,
      vehicleNumber: riderForm.vehicleNumber.trim() || undefined,
      drivingLicenseNumber: riderForm.drivingLicenseNumber.trim() || undefined,
    });
    setRiderForm(INITIAL_RIDER_FORM);
    setShowAddRiderModal(false);
  };

  const openDispatchModal = (delivery: DeliveryShipment) => {
    setDispatchingDelivery(delivery);
    setSelectedAgentId(delivery.driverId || agents[0]?.id || "");
    setMarkOutForDelivery(true);
  };

  const handleDispatchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchingDelivery?.orderId && !dispatchingDelivery?.id) return;
    if (!selectedAgentId) {
      toast.error("Please select a delivery boy");
      return;
    }
    await dispatchMutation.mutateAsync({
      orderId: dispatchingDelivery.orderId || dispatchingDelivery.id,
      agentId: selectedAgentId,
      markOutForDelivery,
    });
    setDispatchingDelivery(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery & Riders"
        description="Add delivery boys, assign riders to store orders, and monitor delivery status"
        actions={
          <Button type="button" className="bg-emerald-700 hover:bg-emerald-800" onClick={() => setShowAddRiderModal(true)}>
            <UserPlus className="h-4 w-4" />
            Add Delivery Boy
          </Button>
        }
      />

      <DataCard>
        <DataCardHeader
          title="Available Delivery Boys"
          description={`${agents.length} rider${agents.length === 1 ? "" : "s"} can accept store pickups via mobile`}
          icon={<Bike className="h-4 w-4 text-emerald-500" />}
        />
        <div className="grid gap-3 p-5 pt-0 sm:grid-cols-2 lg:grid-cols-3">
          {agentsLoading && <p className="text-sm text-muted">Loading riders...</p>}
          {!agentsLoading &&
            agents.map((agent) => (
              <div
                key={agent.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{agent.name}</p>
                  <p className="text-xs text-muted">
                    {agent.phone} · {agent.vehicleType}
                    {agent.vehicleNumber ? ` (${agent.vehicleNumber})` : ""}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <StatusBadge status={agent.status.toLowerCase()} />
                  <span className="text-[11px] text-muted">{agent.activeDeliveries ?? 0} active</span>
                </div>
              </div>
            ))}
          {!agentsLoading && agents.length === 0 && (
            <p className="col-span-full text-sm text-muted">
              No delivery boys registered yet. Click <span className="font-medium text-foreground">Add Delivery Boy</span> to create one.
            </p>
          )}
        </div>
      </DataCard>

      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader
          title="Store Delivery Queue"
          description={`${data?.meta.total ?? 0} orders`}
          icon={<Truck className="h-4 w-4" />}
        />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search orders, customers, riders..." />
        </div>
        <div className="divide-y divide-border">
          {isLoading &&
            Array.from({ length: pageSize }).map((_, i) => (
              <div key={i} className="px-5 py-4">
                <ListRowSkeleton />
              </div>
            ))}
          {!isLoading &&
            data?.data.map((delivery) => (
              <div key={delivery.id} className="flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-emerald-500">{delivery.orderNumber}</span>
                    <StatusBadge status={delivery.status} />
                    {delivery.paymentStatus && (
                      <Badge variant={delivery.paymentStatus === "PAID" ? "success" : "pending"}>
                        ₹{Number(delivery.amount || 0).toFixed(0)} · {delivery.paymentStatus}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 font-medium text-foreground">{delivery.customerName}</p>
                  <div className="mt-2 flex items-start gap-1.5 text-sm text-muted">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                    {delivery.address}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:items-end">
                  <div className="text-sm">
                    <span className="text-muted">Rider: </span>
                    <span className="font-medium text-foreground">{delivery.driverName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted">
                    <Phone className="h-3.5 w-3.5" />
                    {delivery.driverPhone}
                    {delivery.vehicleNumber ? ` · ${delivery.vehicleNumber}` : ""}
                  </div>
                  <p className="text-xs text-muted">{delivery.estimatedDelivery}</p>
                  {delivery.status !== "delivered" && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="mt-1 w-fit border-emerald-500/40 text-emerald-500 hover:bg-emerald-500/10"
                      onClick={() => openDispatchModal(delivery)}
                    >
                      {delivery.driverId ? "Reassign / Dispatch" : "Assign Delivery Boy"}
                    </Button>
                  )}
                </div>
              </div>
            ))}
          {!isLoading && (data?.data?.length ?? 0) === 0 && (
            <div className="px-5 py-10 text-center text-sm text-muted">
              No store orders match this delivery status yet.
            </div>
          )}
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination
              page={data.meta.page}
              totalPages={data.meta.totalPages}
              total={data.meta.total}
              pageSize={data.meta.pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </DataCard>

      {showAddRiderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">Add Delivery Boy</h3>
                <p className="text-xs text-muted">
                  The delivery boy can sign in on the mobile app using this phone number and password.
                </p>
              </div>
              <button type="button" onClick={() => setShowAddRiderModal(false)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleCreateRider} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Full Name *</label>
                <Input
                  required
                  placeholder="e.g. Subir Mondal"
                  value={riderForm.name}
                  onChange={(e) => setRiderForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Phone Number *</label>
                  <Input
                    required
                    placeholder="+91 98310 55432"
                    value={riderForm.phone}
                    onChange={(e) => setRiderForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Email (Optional)</label>
                  <Input
                    type="email"
                    placeholder="rider@pharmacy.com"
                    value={riderForm.email}
                    onChange={(e) => setRiderForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Vehicle Type</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={riderForm.vehicleType}
                    onChange={(e) => setRiderForm((f) => ({ ...f, vehicleType: e.target.value }))}
                  >
                    <option value="MOTORCYCLE">Motorcycle</option>
                    <option value="SCOOTER">Scooter</option>
                    <option value="BICYCLE">Bicycle</option>
                    <option value="CAR">Car / Van</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Vehicle Number</label>
                  <Input
                    placeholder="WB-01-AB-1234"
                    value={riderForm.vehicleNumber}
                    onChange={(e) => setRiderForm((f) => ({ ...f, vehicleNumber: e.target.value }))}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Driving License</label>
                  <Input
                    placeholder="DL-WB-2020-00123"
                    value={riderForm.drivingLicenseNumber}
                    onChange={(e) => setRiderForm((f) => ({ ...f, drivingLicenseNumber: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Mobile Login Password *</label>
                  <Input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={riderForm.password}
                    onChange={(e) => setRiderForm((f) => ({ ...f, password: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setShowAddRiderModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-emerald-700 hover:bg-emerald-800" loading={createAgentMutation.isPending}>
                  <Plus className="h-4 w-4" />
                  Save Delivery Boy
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {dispatchingDelivery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Assign &amp; Dispatch Order</h3>
              <button type="button" onClick={() => setDispatchingDelivery(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleDispatchSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-muted">
                Order <span className="font-semibold text-foreground">{dispatchingDelivery.orderNumber}</span> for{" "}
                {dispatchingDelivery.customerName}
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Select Delivery Boy</label>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                >
                  <option value="">Choose a delivery boy...</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.phone}) · {a.vehicleType} · {a.status}
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-background/60 px-4 py-2.5">
                <span className="text-sm text-foreground">Handed over — mark Out for Delivery now</span>
                <input
                  type="checkbox"
                  checked={markOutForDelivery}
                  onChange={(e) => setMarkOutForDelivery(e.target.checked)}
                  className="h-4 w-4 accent-emerald-600"
                />
              </label>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setDispatchingDelivery(null)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800"
                  disabled={!selectedAgentId}
                  loading={dispatchMutation.isPending}
                >
                  Assign Rider
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
