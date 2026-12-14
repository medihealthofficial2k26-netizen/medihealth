import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "pending"
  | "success"
  | "danger"
  | "info"
  | "new"
  | "online";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-surface text-foreground border border-border",
  pending: "bg-warning-subtle text-warning border border-warning/30",
  success: "bg-primary-subtle text-success border border-success/30",
  danger: "bg-danger-subtle text-danger border border-danger/30",
  info: "bg-info-subtle text-info border border-info/30",
  new: "bg-merchant-accent text-white border border-merchant-accent",
  online: "bg-primary-subtle text-success border border-success/20",
};

export function Badge({
  children,
  variant = "default",
  icon,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {icon}
      {children}
    </span>
  );
}
