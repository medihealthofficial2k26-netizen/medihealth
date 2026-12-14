"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Clock, Store, X } from "lucide-react";
import {
  Badge,
  Button,
  Pagination,
  TableRowSkeleton,
} from "@/components/common";
import {
  useApproveStore,
  usePendingStores,
  useRejectStore,
} from "@/hooks/use-admin";
import { useTranslation } from "@/hooks/use-translation";

export function PendingStoresTable() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const { data, isLoading } = usePendingStores({ page, pageSize });
  const approveMutation = useApproveStore();
  const rejectMutation = useRejectStore();
  const { t } = useTranslation();

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-primary-subtle text-primary">
            <Store className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">
              {t("admin.dashboard.pendingStores")}
            </h2>
            <p className="text-sm text-muted">
              {t("admin.dashboard.pendingStoresDesc")}
            </p>
          </div>
        </div>

        <Link href="/admin/stores">
          <Button variant="outline" size="sm">
            {t("admin.dashboard.viewAllStores")}
          </Button>
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm text-foreground">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-5 py-3 font-medium">Store Name</th>
              <th className="px-5 py-3 font-medium">License</th>
              <th className="px-5 py-3 font-medium">City</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading &&
              Array.from({ length: pageSize }).map((_, i) => (
                <TableRowSkeleton key={i} columns={5} />
              ))}

            {!isLoading &&
              data?.data.map((store) => (
                <tr key={store.id} className="hover:bg-surface/50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-white"
                        style={{ backgroundColor: store.logoColor }}
                      >
                        {store.logoInitials}
                      </div>
                      <span className="font-medium text-foreground">
                        {store.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-muted">{store.license}</td>
                  <td className="px-5 py-4 text-muted">
                    {store.city}, {store.state}
                  </td>
                  <td className="px-5 py-4">
                    <Badge
                      variant="pending"
                      icon={<Clock className="h-3 w-3" />}
                    >
                      {t("status.pending")}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="success-outline"
                        size="sm"
                        loading={
                          approveMutation.isPending &&
                          approveMutation.variables === store.id
                        }
                        onClick={() => approveMutation.mutate(store.id)}
                      >
                        <Check className="h-3.5 w-3.5" />
                        {t("common.approve")}
                      </Button>
                      <Button
                        variant="danger-outline"
                        size="sm"
                        loading={
                          rejectMutation.isPending &&
                          rejectMutation.variables === store.id
                        }
                        onClick={() => rejectMutation.mutate(store.id)}
                      >
                        <X className="h-3.5 w-3.5" />
                        {t("common.reject")}
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {data && (
        <div className="border-t border-border px-5 py-4">
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            total={data.meta.total}
            pageSize={data.meta.pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}
    </div>
  );
}
