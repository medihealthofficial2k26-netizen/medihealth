"use client";

import { useState } from "react";
import { Bike, MapPin, Pencil, Plus, Truck, UserCheck, Users, X } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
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
import {
  useAssignDeliveryAgent,
  useCreateDeliveryAgent,
  useDeliveryAgents,
  useShipments,
  useUpdateDeliveryAgent,
} from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import type { DeliveryAgentItem, Shipment } from "@/types";

const TABS = [
  { label: "All", value: "all" },
  { label: "Unassigned", value: "unassigned" },
  { label: "Assigned", value: "assigned" },
  { label: "Picked Up", value: "picked_up" },
  { label: "In Transit", value: "in_transit" },
  { label: "Delivered", value: "delivered" },
  { label: "Failed", value: "failed" },
];

const INITIAL_AGENT_FORM = {
  name: "",
  phone: "",
  email: "",
  password: "",
  vehicleType: "MOTORCYCLE",
  vehicleNumber: "",
  drivingLicenseNumber: "",
  status: "ONLINE",
};

export function AdminLogisticsPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useShipments(params);
  const { data: agents = [], isLoading: agentsLoading } = useDeliveryAgents();
  const createAgentMutation = useCreateDeliveryAgent();
  const updateAgentMutation = useUpdateDeliveryAgent();
  const assignMutation = useAssignDeliveryAgent();

  const [agentModalMode, setAgentModalMode] = useState<"add" | "edit" | null>(null);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [agentForm, setAgentForm] = useState(INITIAL_AGENT_FORM);

  const [assigningShipment, setAssigningShipment] = useState<Shipment | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState("");

  const openAddAgent = () => {
    setEditingAgentId(null);
    setAgentForm(INITIAL_AGENT_FORM);
    setAgentModalMode("add");
  };

  const openEditAgent = (agent: DeliveryAgentItem) => {
    setEditingAgentId(agent.id);
    setAgentForm({
      name: agent.name || "",
      phone: agent.phone || "",
      email: agent.email || "",
      password: "",
      vehicleType: agent.vehicleType || "MOTORCYCLE",
      vehicleNumber: agent.vehicleNumber || "",
      drivingLicenseNumber: agent.drivingLicenseNumber || "",
      status: agent.status || "ONLINE",
    });
    setAgentModalMode("edit");
  };

  const handleSaveAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentForm.name.trim() || !agentForm.phone.trim()) {
      toast.error("Name and phone number are required");
      return;
    }
    if (agentModalMode === "add") {
      if (!agentForm.password.trim()) {
        toast.error("Password is required so the delivery boy can sign in on mobile");
        return;
      }
      await createAgentMutation.mutateAsync({
        name: agentForm.name.trim(),
        phone: agentForm.phone.trim(),
        email: agentForm.email.trim() || undefined,
        password: agentForm.password.trim(),
        vehicleType: agentForm.vehicleType,
        vehicleNumber: agentForm.vehicleNumber.trim() || undefined,
        drivingLicenseNumber: agentForm.drivingLicenseNumber.trim() || undefined,
      });
    } else if (agentModalMode === "edit" && editingAgentId) {
      await updateAgentMutation.mutateAsync({
        id: editingAgentId,
        payload: {
          name: agentForm.name.trim(),
          phone: agentForm.phone.trim(),
          email: agentForm.email.trim() || undefined,
          password: agentForm.password.trim() || undefined,
          vehicleType: agentForm.vehicleType,
          vehicleNumber: agentForm.vehicleNumber.trim() || undefined,
          drivingLicenseNumber: agentForm.drivingLicenseNumber.trim() || undefined,
          status: agentForm.status,
        },
      });
    }
    setAgentModalMode(null);
  };

  const openAssignModal = (shipment: Shipment) => {
    setAssigningShipment(shipment);
    setSelectedAgentId(shipment.driverId || agents[0]?.id || "");
  };

  const handleAssignSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningShipment?.orderId || !selectedAgentId) {
      toast.error("Please select a delivery boy");
      return;
    }
    await assignMutation.mutateAsync({
      orderId: assigningShipment.orderId,
      agentId: selectedAgentId,
    });
    setAssigningShipment(null);
  };

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Logistics & Delivery Boys"
        description="Manage delivery partners, assign orders to riders, and track live deliveries"
        actions={
          <Button type="button" onClick={openAddAgent}>
            <Plus className="h-4 w-4" />
            Add Delivery Boy
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-4">
        {[
          { label: "Total Delivery Boys", value: summary?.totalRiders ?? agents.length, icon: Users },
          {
            label: "Online / On Delivery",
            value:
              summary?.onlineRiders ??
              agents.filter((a) => ["ONLINE", "ON_DELIVERY"].includes((a.status || "").toUpperCase())).length,
            icon: UserCheck,
          },
          { label: "Awaiting Rider", value: summary?.unassignedOrders ?? 0, icon: Bike },
          { label: "Active Deliveries", value: summary?.activeDeliveries ?? 0, icon: Truck },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2 text-muted">
              <Icon className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium">{label}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
          </div>
        ))}
      </div>

      <DataCard>
        <DataCardHeader
          title="Delivery Boys Roster"
          description={`${agents.length} registered delivery partner${agents.length === 1 ? "" : "s"}`}
          icon={<Bike className="h-4 w-4" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Delivery Boy</th>
                <th className="px-5 py-3 font-medium">Phone / Login</th>
                <th className="px-5 py-3 font-medium">Vehicle</th>
                <th className="px-5 py-3 font-medium">Active / Done</th>
                <th className="px-5 py-3 font-medium">Availability</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {agentsLoading && Array.from({ length: 3 }).map((_, i) => <TableRowSkeleton key={i} columns={6} />)}
              {!agentsLoading &&
                agents.map((agent) => (
                  <tr key={agent.id} className="hover:bg-surface/70">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-foreground">{agent.name}</p>
                      <p className="text-xs text-muted">{agent.email || "Phone login enabled"}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-foreground">{agent.phone}</td>
                    <td className="px-5 py-3.5">
                      <Badge variant="info">{agent.vehicleType}</Badge>
                      {agent.vehicleNumber && (
                        <p className="mt-1 font-mono text-xs text-muted">{agent.vehicleNumber}</p>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted">
                      {agent.activeDeliveries ?? 0} active · {agent.completedDeliveries ?? 0} delivered
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={agent.status.toLowerCase()} />
                    </td>
                    <td className="px-5 py-3.5">
                      <Button type="button" variant="outline" size="sm" onClick={() => openEditAgent(agent)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))}
              {!agentsLoading && agents.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-8 text-center text-sm text-muted">
                    No delivery boys added yet. Click <span className="font-medium text-foreground">Add Delivery Boy</span> above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </DataCard>

      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader title="Shipments & Dispatch Queue" description={`${data?.meta.total ?? 0} shipments`} icon={<Truck className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search tracking ID, orders, rider..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Tracking / Order</th>
                <th className="px-5 py-3 font-medium">Route</th>
                <th className="px-5 py-3 font-medium">Assigned Delivery Boy</th>
                <th className="px-5 py-3 font-medium">Payment</th>
                <th className="px-5 py-3 font-medium">ETA / Update</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)}
              {!isLoading &&
                data?.data.map((shipment) => (
                  <tr key={shipment.id} className="hover:bg-surface/70">
                    <td className="px-5 py-4">
                      <p className="font-mono text-xs font-medium text-primary">{shipment.trackingId}</p>
                      <p className="text-xs font-semibold text-foreground">{shipment.orderNumber}</p>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1 text-xs text-muted">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {shipment.from} → {shipment.to}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">{shipment.driverName || "Unassigned"}</p>
                      {shipment.driverPhone && <p className="text-xs text-muted">{shipment.driverPhone}</p>}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">
                      ₹{Number(shipment.amount || 0).toFixed(0)} · {shipment.paymentStatus || "PENDING"}
                    </td>
                    <td className="px-5 py-4 text-xs text-muted">{shipment.estimatedDelivery}</td>
                    <td className="px-5 py-4"><StatusBadge status={shipment.status} /></td>
                    <td className="px-5 py-4">
                      {shipment.orderId && shipment.status !== "delivered" && (
                        <Button type="button" variant="outline" size="sm" onClick={() => openAssignModal(shipment)}>
                          {shipment.driverId ? "Reassign Rider" : "Assign Rider"}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              {!isLoading && (data?.data?.length ?? 0) === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-sm text-muted">
                    No shipments found in this queue.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {data && (
          <div className="border-t border-border px-5 py-4">
            <Pagination page={data.meta.page} totalPages={data.meta.totalPages} total={data.meta.total} pageSize={data.meta.pageSize} onPageChange={setPage} onPageSizeChange={setPageSize} />
          </div>
        )}
      </DataCard>

      {agentModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {agentModalMode === "add" ? "Add Delivery Boy" : "Edit Delivery Boy"}
                </h3>
                <p className="text-xs text-muted">
                  Delivery boy can sign in on the mobile app using this phone/email and password.
                </p>
              </div>
              <button type="button" onClick={() => setAgentModalMode(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAgent} className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Full Name *</label>
                <Input
                  required
                  placeholder="e.g. Subir Mondal"
                  value={agentForm.name}
                  onChange={(e) => setAgentForm((f) => ({ ...f, name: e.target.value }))}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Phone Number *</label>
                  <Input
                    required
                    placeholder="+91 98765 43210"
                    value={agentForm.phone}
                    onChange={(e) => setAgentForm((f) => ({ ...f, phone: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Email (Optional)</label>
                  <Input
                    type="email"
                    placeholder="rider@medihealth.com"
                    value={agentForm.email}
                    onChange={(e) => setAgentForm((f) => ({ ...f, email: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Vehicle Type</label>
                  <select
                    className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                    value={agentForm.vehicleType}
                    onChange={(e) => setAgentForm((f) => ({ ...f, vehicleType: e.target.value }))}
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
                    value={agentForm.vehicleNumber}
                    onChange={(e) => setAgentForm((f) => ({ ...f, vehicleNumber: e.target.value }))}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">Driving License</label>
                  <Input
                    placeholder="DL-WB-2020-00123"
                    value={agentForm.drivingLicenseNumber}
                    onChange={(e) => setAgentForm((f) => ({ ...f, drivingLicenseNumber: e.target.value }))}
                  />
                </div>
                {agentModalMode === "edit" && (
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-muted">Availability</label>
                    <select
                      className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                      value={agentForm.status}
                      onChange={(e) => setAgentForm((f) => ({ ...f, status: e.target.value }))}
                    >
                      <option value="ONLINE">Online</option>
                      <option value="OFFLINE">Offline</option>
                      <option value="ON_DELIVERY">On Delivery</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  {agentModalMode === "add" ? "Mobile App Password *" : "Reset Password (Optional)"}
                </label>
                <Input
                  type="password"
                  required={agentModalMode === "add"}
                  placeholder={agentModalMode === "add" ? "Min 6 characters" : "Leave blank to keep existing password"}
                  value={agentForm.password}
                  onChange={(e) => setAgentForm((f) => ({ ...f, password: e.target.value }))}
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setAgentModalMode(null)}>
                  Cancel
                </Button>
                <Button type="submit" loading={createAgentMutation.isPending || updateAgentMutation.isPending}>
                  {agentModalMode === "add" ? "Create Delivery Boy" : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {assigningShipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Assign Delivery Boy</h3>
              <button type="button" onClick={() => setAssigningShipment(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleAssignSubmit} className="mt-4 space-y-4">
              <p className="text-xs text-muted">
                Order <span className="font-semibold text-foreground">{assigningShipment.orderNumber}</span> ·{" "}
                {assigningShipment.from} → {assigningShipment.to}
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">Select Delivery Boy</label>
                <select
                  className="h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground"
                  value={selectedAgentId}
                  onChange={(e) => setSelectedAgentId(e.target.value)}
                >
                  <option value="">Choose a rider...</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.phone}) · {a.vehicleType} · {a.status}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-2 border-t border-border pt-4">
                <Button type="button" variant="outline" onClick={() => setAssigningShipment(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={!selectedAgentId} loading={assignMutation.isPending}>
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
