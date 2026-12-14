"use client";

import Link from "next/link";
import { Check, FileText, X } from "lucide-react";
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
import { useApprovePrescription, useMerchantPrescriptions, useRejectPrescription } from "@/hooks/use-merchant";
import { useListPage } from "@/hooks/use-list-page";
import { formatCurrency } from "@/lib/utils";

const TABS = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Under Review", value: "under_review" },
  { label: "Approved", value: "approved" },
  { label: "Rejected", value: "rejected" },
];

export function MerchantPrescriptionsPage() {
  const { page, pageSize, search, status, setPage, setPageSize, setSearch, setStatus, params } = useListPage();
  const { data, isLoading } = useMerchantPrescriptions(params);
  const approveMutation = useApprovePrescription();
  const rejectMutation = useRejectPrescription();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        description="Review and verify customer prescriptions"
        actions={
          <Link href="/merchant/dashboard">
            <Button variant="outline" className="border-emerald-300 text-emerald-700">Go to Rx Review</Button>
          </Link>
        }
      />
      <FilterTabs tabs={TABS} active={status} onChange={setStatus} />
      <DataCard>
        <DataCardHeader title="Prescription Queue" description={`${data?.meta.total ?? 0} prescriptions`} icon={<FileText className="h-4 w-4" />} />
        <div className="border-b border-border px-5 py-4">
          <SearchToolbar search={search} onSearchChange={setSearch} placeholder="Search prescriptions, patients..." />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Rx ID</th>
                <th className="px-5 py-3 font-medium">Patient</th>
                <th className="px-5 py-3 font-medium">Doctor</th>
                <th className="px-5 py-3 font-medium">Medicines</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium">Submitted</th>
                <th className="px-5 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && Array.from({ length: pageSize }).map((_, i) => <TableRowSkeleton key={i} columns={8} />)}
              {!isLoading && data?.data.map((rx) => (
                <tr key={rx.id} className="hover:bg-surface/70">
                  <td className="px-5 py-4 font-medium text-emerald-700">{rx.prescriptionNumber}</td>
                  <td className="px-5 py-4 text-foreground">{rx.patientName}</td>
                  <td className="px-5 py-4 text-muted">{rx.doctorName}</td>
                  <td className="px-5 py-4 text-muted">{rx.medicinesCount}</td>
                  <td className="px-5 py-4 font-medium">{formatCurrency(rx.totalAmount, "INR")}</td>
                  <td className="px-5 py-4"><StatusBadge status={rx.status} /></td>
                  <td className="px-5 py-4 text-muted">{rx.submittedAt}</td>
                  <td className="px-5 py-4">
                    {(rx.status === "pending" || rx.status === "under_review") ? (
                      <div className="flex gap-2">
                        <Button variant="success-outline" size="sm" loading={approveMutation.isPending && approveMutation.variables === rx.id} onClick={() => approveMutation.mutate(rx.id)}>
                          <Check className="h-3.5 w-3.5" />
                        </Button>
                        <Button variant="danger-outline" size="sm" loading={rejectMutation.isPending && rejectMutation.variables === rx.id} onClick={() => rejectMutation.mutate(rx.id)}>
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <Button variant="outline" size="sm">View</Button>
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
    </div>
  );
}
