import { Badge, type BadgeVariant } from "./badge";
import { Clock, CheckCircle, XCircle, Truck, Package, AlertTriangle } from "lucide-react";

const STATUS_MAP: Record<string, { variant: BadgeVariant; label: string; icon?: React.ReactNode }> = {
  pending: { variant: "pending", label: "Pending", icon: <Clock className="h-3 w-3" /> },
  processing: { variant: "info", label: "Processing" },
  under_review: { variant: "info", label: "Under Review" },
  ready: { variant: "info", label: "Ready" },
  shipped: { variant: "info", label: "Shipped", icon: <Truck className="h-3 w-3" /> },
  in_transit: { variant: "info", label: "In Transit", icon: <Truck className="h-3 w-3" /> },
  picked_up: { variant: "info", label: "Picked Up" },
  assigned: { variant: "pending", label: "Assigned" },
  delivered: { variant: "success", label: "Delivered", icon: <CheckCircle className="h-3 w-3" /> },
  approved: { variant: "success", label: "Approved", icon: <CheckCircle className="h-3 w-3" /> },
  active: { variant: "success", label: "Active", icon: <CheckCircle className="h-3 w-3" /> },
  in_stock: { variant: "success", label: "In Stock" },
  online: { variant: "online", label: "Online" },
  offline: { variant: "default", label: "Offline" },
  on_delivery: { variant: "info", label: "On Delivery", icon: <Truck className="h-3 w-3" /> },
  unassigned: { variant: "pending", label: "Awaiting Rider", icon: <Clock className="h-3 w-3" /> },
  completed: { variant: "success", label: "Completed", icon: <CheckCircle className="h-3 w-3" /> },
  success: { variant: "success", label: "Success" },
  rejected: { variant: "danger", label: "Rejected", icon: <XCircle className="h-3 w-3" /> },
  cancelled: { variant: "danger", label: "Cancelled", icon: <XCircle className="h-3 w-3" /> },
  failed: { variant: "danger", label: "Failed", icon: <XCircle className="h-3 w-3" /> },
  suspended: { variant: "danger", label: "Suspended" },
  inactive: { variant: "default", label: "Inactive" },
  out_of_stock: { variant: "danger", label: "Out of Stock", icon: <Package className="h-3 w-3" /> },
  low_stock: { variant: "pending", label: "Low Stock", icon: <AlertTriangle className="h-3 w-3" /> },
  partial: { variant: "pending", label: "Partial" },
  pending_admin_routing: { variant: "pending", label: "Pending Admin Routing", icon: <Clock className="h-3 w-3" /> },
  forwarded_to_pharmacy: { variant: "info", label: "Forwarded to Pharmacy", icon: <Package className="h-3 w-3" /> },
  ready_for_pickup: { variant: "info", label: "Ready for Pickup", icon: <Package className="h-3 w-3" /> },
  out_for_delivery: { variant: "info", label: "Out for Delivery", icon: <Truck className="h-3 w-3" /> },
  pending_admin_confirmation: { variant: "pending", label: "Awaiting Admin Confirmation", icon: <Clock className="h-3 w-3" /> },
  confirmed: { variant: "success", label: "Confirmed", icon: <CheckCircle className="h-3 w-3" /> },
  booked: { variant: "info", label: "Booked" },
  quotes_ready: { variant: "info", label: "Quotes Ready" },
  collector_dispatched: { variant: "success", label: "Collector Dispatched", icon: <Truck className="h-3 w-3" /> },
  dispatched: { variant: "success", label: "Dispatched", icon: <Truck className="h-3 w-3" /> },
  notified: { variant: "info", label: "Provider Notified" },
  sourced: { variant: "info", label: "Sourced" },
  pending_admin: { variant: "pending", label: "Pending Admin", icon: <Clock className="h-3 w-3" /> },
};

interface StatusBadgeProps {
  status: string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { variant: "default" as const, label: status };
  return (
    <Badge variant={config.variant} icon={config.icon} className={className}>
      {config.label}
    </Badge>
  );
}
