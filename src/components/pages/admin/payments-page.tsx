"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Download, CheckCircle2, Receipt } from "lucide-react";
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
import { usePayments } from "@/hooks/use-admin";
import { useListPage } from "@/hooks/use-list-page";
import { adminService } from "@/services/admin.service";
import { formatCurrency, formatDateTimeDDMMYY } from "@/lib/utils";

const TABS = [
  { label: "All", value: "all" },
  { label: "Completed", value: "completed" },
  { label: "Processing", value: "processing" },
  { label: "Pending", value: "pending" },
  { label: "Failed", value: "failed" },
];

const TYPE_LABELS: Record<string, string> = {
  payout: "Payout",
  refund: "Refund",
  commission: "Commission",
  settlement: "Settlement",
};

export function AdminPaymentsPage() {
  const queryClient = useQueryClient();
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = usePayments(params);
  const { data: merchantBillsData } = useQuery({
    queryKey: ["admin", "merchant-bills"],
    queryFn: () => adminService.getMerchantCommissionBills(),
    refetchInterval: 15_000,
  });
  const markBillPaidMut = useMutation({
    mutationFn: (id: string) => adminService.markMerchantBillPaid(id),
    onSuccess: () => {
      toast.success("Merchant commission bill marked Paid by Admin!");
      queryClient.invalidateQueries({ queryKey: ["admin", "merchant-bills"] });
    },
  });
  const rows = data?.data ?? [];
  const totalAmount = rows.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const pendingAmount = rows.filter((p) => p.status === "pending").reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const completedCount = rows.filter((p) => p.status === "completed").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments"
        description="Payouts, settlements, and transaction history"
        actions={<Button variant="outline"><Download className="h-4 w-4" />Export Report</Button>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted">Total Transaction Volume</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{formatCurrency(totalAmount, "INR")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted">Pending Settlements</p>
          <p className="mt-1 text-2xl font-bold text-orange-600">{formatCurrency(pendingAmount, "INR")}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-sm text-muted">Completed Payments</p>
          <p className="mt-1 text-2xl font-bold text-primary">{completedCount}</p>
        </div>
      </div>
      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader
          title="Merchant Commission Bills Sent to Admin"
          description={`Today (${merchantBillsData?.todayDate || "Today"}): Total Sent ₹${Number(merchantBillsData?.todayTotalSent || 0).toFixed(2)} • Paid ₹${Number(merchantBillsData?.todayPaidByAdmin || 0).toFixed(2)}`}
          icon={<Receipt className="h-4 w-4 text-primary" />}
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="bg-surface uppercase text-muted">
              <tr>
                <th className="px-5 py-3">Bill #</th>
                <th className="px-5 py-3">Pharmacy</th>
                <th className="px-5 py-3">Order / Invoice</th>
                <th className="px-5 py-3">Customer Total</th>
                <th className="px-5 py-3">Comm % &amp; Amount</th>
                <th className="px-5 py-3">Date &amp; Time</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(merchantBillsData?.bills || []).map((b: any) => (
                <tr key={b.id}>
                  <td className="px-5 py-3 font-mono font-semibold text-primary">{b.billNumber}</td>
                  <td className="px-5 py-3 font-medium">{b.storeName}</td>
                  <td className="px-5 py-3">{b.orderNumber} / {b.customerInvoiceNumber || "—"}</td>
                  <td className="px-5 py-3">{formatCurrency(b.orderSubtotal, "INR")}</td>
                  <td className="px-5 py-3 font-bold">{b.commissionPercent}% = {formatCurrency(b.commissionAmount, "INR")}</td>
                  <td className="px-5 py-3 text-muted">{formatDateTimeDDMMYY(b.createdAt)}</td>
                  <td className="px-5 py-3"><StatusBadge status={b.paymentStatus === "PAID_BY_ADMIN" ? "completed" : "pending"} /></td>
                  <td className="px-5 py-3">
                    {b.paymentStatus === "PAID_BY_ADMIN" ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Paid
                      </span>
                    ) : (
                      <Button size="sm" variant="outline" onClick={() => markBillPaidMut.mutate(b.id)}>
                        Mark Paid by Admin
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DataCard>
      <DataCard>
        <DataCardHeader title="Transactions" description={`${data?.meta.total ?? 0} transactions`} icon={<CreditCard className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search transactions, stores..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Transaction ID</th>
                <th className="px-5 py-3 font-medium">Store</th>
                <th className="px-5 py-3 font-medium">Type</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Method</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)}
              {!isLoading && data?.data.map((payment) => (
                <tr key={payment.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4 font-mono text-xs font-medium text-primary">{payment.transactionId}</td>
                  <td className="px-5 py-4 text-foreground">{payment.storeName}</td>
                  <td className="px-5 py-4"><Badge>{TYPE_LABELS[payment.type]}</Badge></td>
                  <td className="px-5 py-4 font-medium">{formatCurrency(payment.amount, "INR")}</td>
                  <td className="px-5 py-4 text-muted">{payment.method}</td>
                  <td className="px-5 py-4"><StatusBadge status={payment.status} /></td>
                  <td className="px-5 py-4 text-muted">{payment.date}</td>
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
    </div>
  );
}
