"use client";

import { cn } from "@/lib/utils";

interface FilterTab {
  label: string;
  value: string;
  count?: number;
}

interface FilterTabsProps {
  tabs: FilterTab[];
  active: string;
  onChange: (value: string) => void;
  className?: string;
}

export function FilterTabs({ tabs, active, onChange, className }: FilterTabsProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-colors",
            active === tab.value
              ? "bg-primary text-white shadow-sm"
              : "border border-border bg-card text-muted hover:bg-surface-hover hover:text-foreground",
          )}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span className={cn(
              "rounded-full px-1.5 py-0.5 text-xs",
              active === tab.value ? "bg-card/20" : "bg-surface",
            )}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
