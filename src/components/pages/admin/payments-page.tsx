"use client";

import { CreditCard, Download } from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";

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
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = usePayments(params);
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
