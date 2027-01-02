"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { FileText, ShoppingBag, Receipt, Truck, X, Printer, CheckCircle2, IndianRupee } from "lucide-react";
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
import { useMerchantOrders } from "@/hooks/use-merchant";
import { useListPage } from "@/hooks/use-list-page";
import { merchantService } from "@/services/merchant.service";
import { formatCurrency, formatDateTimeDDMMYY } from "@/lib/utils";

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
  const { data: commData } = useQuery({
    queryKey: ["merchant", "commission-bills"],
    queryFn: () => merchantService.getCommissionBills(),
    refetchInterval: 15_000,
  });
  const [activeBill, setActiveBill] = useState<any>(null);
  const [commissionPercentInput, setCommissionPercentInput] = useState<string>("");

  const billMutation = useMutation({
    mutationFn: ({ orderId, commissionPercent }: { orderId: string; commissionPercent?: number }) =>
      merchantService.prepareAndGenerateBill(orderId, { commissionPercent }),
    onSuccess: (res: any) => {
      toast.success(
        `Bill ${res.bill?.invoiceNumber} printed & Commission Bill ${res.commissionBill?.billNumber} sent to Admin! Today's Total: ₹${res.todayTotalSent}`,
      );
      setActiveBill(res.bill);
      queryClient.invalidateQueries({ queryKey: ["merchant"] });
    },
    onError: () => toast.error("Failed to generate pharmacy bill"),
  });

  const paidByAdminMutation = useMutation({
    mutationFn: (billId: string) => merchantService.markCommissionBillPaidByAdmin(billId),
    onSuccess: () => {
      toast.success("Marked as Paid by Admin!");
      queryClient.invalidateQueries({ queryKey: ["merchant", "commission-bills"] });
    },
    onError: () => toast.error("Could not update status"),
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
        <DataCardHeader
          title="Order Queue"
          description={`${data?.meta.total ?? 0} orders • 20% discount applied automatically`}
          icon={<ShoppingBag className="h-4 w-4" />}
          actions={
            <div className="flex items-center gap-2 text-xs">
              <span className="text-muted font-medium">Admin Comm %:</span>
              <Input
                type="number"
                className="h-8 w-20 text-xs"
                placeholder={String(commData?.defaultCommissionPercent ?? 10)}
                value={commissionPercentInput}
                onChange={(e) => setCommissionPercentInput(e.target.value)}
              />
            </div>
          }
        />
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
                  <td className="px-5 py-4 text-xs text-muted">{formatDateTimeDDMMYY(order.createdAt)}</td>
                  <td className="px-5 py-4 flex flex-wrap gap-2">
                    {!order.invoiceNumber ? (
                      <Button
                        size="sm"
                        onClick={() =>
                          billMutation.mutate({
                            orderId: order.id,
                            commissionPercent: commissionPercentInput.trim() ? Number(commissionPercentInput) : undefined,
                          })
                        }
                        loading={billMutation.isPending}
                      >
                        <Receipt className="h-3.5 w-3.5 mr-1" /> Prepare &amp; Print Bill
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

      {/* Merchant-to-Admin Commission Bills & Daily Auto Total */}
      <DataCard>
        <DataCardHeader
          title="Commission Bills Sent to Admin"
          description={`Today (${commData?.todayDate || "Today"}): ₹${Number(commData?.todayTotalSent || 0).toFixed(2)} across ${commData?.todayBillsCount || 0} bills`}
          icon={<IndianRupee className="h-4 w-4 text-emerald-600" />}
        />
        <div className="grid gap-3 px-5 pb-4 sm:grid-cols-4">
          <div className="rounded-xl border border-border bg-surface/50 p-3">
            <p className="text-[11px] text-muted">Today Customer Bills (20% Off)</p>
            <p className="text-lg font-bold text-foreground">{formatCurrency(commData?.todayOrderTotal || 0, "INR")}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface/50 p-3">
            <p className="text-[11px] text-muted">Today Sent to Admin (+ Auto)</p>
            <p className="text-lg font-bold text-primary">{formatCurrency(commData?.todayTotalSent || 0, "INR")}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface/50 p-3">
            <p className="text-[11px] text-muted">Today Paid by Admin</p>
            <p className="text-lg font-bold text-emerald-600">{formatCurrency(commData?.todayPaidByAdmin || 0, "INR")}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface/50 p-3">
            <p className="text-[11px] text-muted">Pending Admin Payout</p>
            <p className="text-lg font-bold text-amber-600">{formatCurrency(commData?.allTimePending || 0, "INR")}</p>
          </div>
        </div>
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-surface uppercase text-muted">
              <tr>
                <th className="px-5 py-3">Bill #</th>
                <th className="px-5 py-3">Order / Customer Invoice</th>
                <th className="px-5 py-3">Customer Total</th>
                <th className="px-5 py-3">Admin Comm %</th>
                <th className="px-5 py-3">Bill Sent to Admin</th>
                <th className="px-5 py-3">Date &amp; Time</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Paid by Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(commData?.bills || []).length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-6 text-center text-muted">
                    Generate a customer bill above to send the commission bill to Admin automatically.
                  </td>
                </tr>
              )}
              {(commData?.bills || []).map((b: any) => (
                <tr key={b.id}>
                  <td className="px-5 py-3 font-mono font-semibold text-primary">{b.billNumber}</td>
                  <td className="px-5 py-3">{b.orderNumber} / {b.customerInvoiceNumber || "—"}</td>
                  <td className="px-5 py-3 font-medium">{formatCurrency(b.orderSubtotal, "INR")}</td>
                  <td className="px-5 py-3">{b.commissionPercent}%</td>
                  <td className="px-5 py-3 font-bold text-foreground">{formatCurrency(b.commissionAmount, "INR")}</td>
                  <td className="px-5 py-3 text-muted">{formatDateTimeDDMMYY(b.createdAt)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={b.paymentStatus === "PAID_BY_ADMIN" ? "completed" : "pending"} />
                  </td>
                  <td className="px-5 py-3">
                    {b.paymentStatus === "PAID_BY_ADMIN" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Paid by Admin
                      </span>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => paidByAdminMutation.mutate(b.id)}
                        loading={paidByAdminMutation.isPending}
                      >
                        Paid by Admin
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
              <p className="font-bold text-foreground">
                Invoice #: {activeBill.invoiceNumber} • {formatDateTimeDDMMYY(activeBill.generatedAt)}
              </p>
              <p>Patient Name: <strong>{activeBill.patient?.name}</strong></p>
              <p>Phone: {activeBill.patient?.phone}</p>
              <p>Address: {activeBill.patient?.address?.addressLine1 || activeBill.patient?.address?.street || "Kolkata, WB"}</p>
            </div>

            <div className="border-t border-b border-border py-3 space-y-2 text-xs">
              {(activeBill.items || []).map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between">
                  <span>
                    {item.medicineName} × {item.quantity}
                    {item.mrp > item.unitPrice ? (
                      <span className="ml-1.5 text-emerald-600">(MRP ₹{item.mrp} • {item.discountPercent || 20}% off)</span>
                    ) : null}
                  </span>
                  <span className="font-semibold">₹{Number(item.totalPrice).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-1 text-sm">
              <div className="flex justify-between text-xs text-emerald-600 font-semibold">
                <span>Delivery Fee</span>
                <span>FREE (₹0.00)</span>
              </div>
              <div className="flex justify-between font-bold text-base">
                <span>Total Bill Amount</span>
                <span className="text-primary">₹{Number(activeBill.totalAmount || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => window.print()}>
                <Printer className="h-4 w-4 mr-1" /> Print Bill for Delivery Boy
              </Button>
              <Button onClick={() => setActiveBill(null)}>Done</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
