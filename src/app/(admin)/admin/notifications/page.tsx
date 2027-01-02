"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Bell, Check, CheckCheck } from "lucide-react";
import { toast } from "sonner";
import { Button, DataCard, DataCardHeader, PageHeader, Badge } from "@/components/common";
import { adminService } from "@/services/admin.service";
import { formatDateTimeDDMMYY } from "@/lib/utils";

export default function AdminNotificationsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "notifications"],
    queryFn: () => adminService.getNotifications(),
    refetchInterval: 10_000,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => adminService.markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] }),
  });

  const markAllRead = useMutation({
    mutationFn: () => adminService.markAllNotificationsRead(),
    onSuccess: () => {
      toast.success("All alerts marked read");
      queryClient.invalidateQueries({ queryKey: ["admin", "notifications"] });
    },
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Alerts & Dispatch Feed"
        description="Real-time notifications for medicine orders, unavailable 'Order Now' requests, doctor approvals, ₹100 bookings, ambulances, blood tests, diagnostics, and care staff."
        actions={
          <Button variant="outline" onClick={() => markAllRead.mutate()} loading={markAllRead.isPending}>
            <CheckCheck className="h-4 w-4 mr-1" /> Mark All Read
          </Button>
        }
      />

      <DataCard>
        <DataCardHeader
          title={`Notifications (${data?.unreadCount ?? 0} unread)`}
          description="Live platform activity"
          icon={<Bell className="h-4 w-4" />}
        />
        <div className="divide-y divide-border">
          {isLoading && <p className="p-6 text-sm text-muted">Loading alerts...</p>}
          {!isLoading && (data?.data || []).length === 0 && (
            <p className="p-6 text-sm text-muted">No notifications yet. New bookings, orders, and registrations will appear here automatically.</p>
          )}
          {(data?.data || []).map((n: any, idx: number) => (
            <div key={n.id} className={`flex items-start justify-between gap-4 p-5 ${n.isRead ? "opacity-75" : "bg-primary/5"}`}>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[11px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <Badge variant={n.isRead ? "default" : "info"}>{n.category}</Badge>
                  <p className="text-sm font-bold text-foreground">{n.title}</p>
                </div>
                <p className="text-xs text-muted">{n.message}</p>
                <p className="text-[11px] text-muted">{formatDateTimeDDMMYY(n.createdAt)}</p>
              </div>
              {!n.isRead && (
                <Button size="sm" variant="outline" onClick={() => markRead.mutate(n.id)}>
                  <Check className="h-3.5 w-3.5 mr-1" /> Mark Read
                </Button>
              )}
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}
