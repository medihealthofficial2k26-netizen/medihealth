"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, ShoppingBag, Receipt, Truck, X, Printer } from "lucide-react";
import { toast } from "sonner";
import {
  Badge,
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
import { useMerchantOrders } from "@/hooks/use-merchant";
import { useListPage } from "@/hooks/use-list-page";
import { merchantService } from "@/services/merchant.service";
import { formatCurrency } from "@/lib/utils";

const TABS = [
  { label: "All", value: "all" },
  { label: "Forwarded by Admin", value: "forwarded_to_pharmacy" },
  { label: "Ready for Pickup", value: "ready_for_pickup" },
  { label: "Out for Delivery", value: "out_for_delivery" },
  { label: "Delivered", value: "delivered" },
];

export function MerchantOrdersPage() {
  const queryClient = useQueryClient();
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useMerchantOrders(params);
  const [activeBill, setActiveBill] = useState<any>(null);

  const billMutation = useMutation({
    mutationFn: (orderId: string) => merchantService.prepareAndGenerateBill(orderId),
    onSuccess: (res: any) => {
      toast.success(`Pharmacy bill ${res.bill?.invoiceNumber} generated! Ready for delivery handover.`);
      setActiveBill(res.bill);
      queryClient.invalidateQueries({ queryKey: ["merchant"] });
    },
    onError: () => toast.error("Failed to generate pharmacy bill"),
  });

  const handoverMutation = useMutation({
    mutationFn: (orderId: string) => merchantService.handoverOrder(orderId),
    onSuccess: () => {
      toast.success("Order handed over to delivery person!");
      queryClient.invalidateQueries({ queryKey: ["merchant"] });
    },
    onError: () => toast.error("Failed to mark handover"),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Forwarded Orders & Pharmacy Billing"
        description="Orders forwarded from Admin Panel. Prepare medicines, generate a bill in your pharmacy's own name with patient details, and hand over to the delivery person."
      />
      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader title="Order Queue" description={`${data?.meta.total ?? 0} orders`} icon={<ShoppingBag className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search orders, patients..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Order</th>
                <th className="px-5 py-3 font-medium">Patient Details</th>
                <th className="px-5 py-3 font-medium">Items</th>
                <th className="px-5 py-3 font-medium">Total</th>
                <th className="px-5 py-3 font-medium">Rx</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
                <th className="px-5 py-3 font-medium">Pharmacy Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={8} />)}
              {!isLoading && data?.data.map((order: any) => (
                <tr key={order.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4 font-medium text-emerald-700">{order.orderNumber}</td>
                  <td className="px-5 py-4">
                    <p className="text-foreground font-medium">{order.customerName}</p>
                    <p className="text-xs text-muted">{order.phone} • {order.address}</p>
                  </td>
                  <td className="px-5 py-4 text-muted">{order.itemsCount}</td>
                  <td className="px-5 py-4 font-medium">{formatCurrency(order.total, "INR")}</td>
                  <td className="px-5 py-4">
                    {order.hasPrescription ? (
                      <Badge variant="info"><FileText className="h-3 w-3" />Yes</Badge>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                  <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                  <td className="px-5 py-4 text-muted">{order.createdAt}</td>
                  <td className="px-5 py-4 flex flex-wrap gap-2">
                    {!order.invoiceNumber ? (
                      <Button
                        size="sm"
                        onClick={() => billMutation.mutate(order.id)}
                        loading={billMutation.isPending}
                      >
                        <Receipt className="h-3.5 w-3.5 mr-1" /> Prepare &amp; Generate Bill
                      </Button>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setActiveBill(order.invoiceDataJson)}
                        >
                          <Receipt className="h-3.5 w-3.5 mr-1" /> {order.invoiceNumber}
                        </Button>
                        {order.rawStatus === "READY_FOR_PICKUP" && (
                          <Button
                            size="sm"
                            onClick={() => handoverMutation.mutate(order.id)}
                            loading={handoverMutation.isPending}
                          >
                            <Truck className="h-3.5 w-3.5 mr-1" /> Handover to Rider
                          </Button>
                        )}
                      </>
                    )}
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

      {/* Pharmacy Tax Bill Modal */}
      {activeBill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">{activeBill.pharmacy?.name}</h3>
                <p className="text-xs text-muted">
                  License: {activeBill.pharmacy?.licenseNumber} • GST: {activeBill.pharmacy?.gstNumber}
                </p>
                <p className="text-xs text-muted">{activeBill.pharmacy?.address}</p>
              </div>
              <button onClick={() => setActiveBill(null)} className="text-muted hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-surface p-3 text-xs space-y-1">
              <p className="font-bold text-foreground">Invoice #: {activeBill.invoiceNumber}</p>
              <p>Patient Name: <strong>{activeBill.patient?.name}</strong></p>
              <p>Phone: {activeBill.patient?.phone}</p>
              <p>Address: {activeBill.patient?.address?.addressLine1 || activeBill.patient?.address?.street || "Kolkata, WB"}</p>
            </div>

            <div className="border-t border-b border-border py-3 space-y-2 text-xs">
              {(activeBill.items || []).map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between">
                  <span>{item.medicineName} × {item.quantity}</span>
                  <span className="font-semibold">₹{Number(item.totalPrice).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-xs text-muted">
                <span>Delivery Fee</span>
                <span>₹{Number(activeBill.deliveryFee || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>Total Bill Amount</span>
                <span className="text-primary">₹{Number(activeBill.totalAmount || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4 mr-1" /> Print Bill
              </Button>
              <Button onClick={() => setActiveBill(null)}>Done</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
