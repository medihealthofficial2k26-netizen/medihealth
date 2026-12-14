"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

interface ChartPoint {
  label: string;
  value: number;
}

interface AreaLineChartProps {
  data: ChartPoint[];
  className?: string;
  color?: string;
  height?: number;
}

export function AreaLineChart({
  data,
  className,
  color = "var(--success)",
  height = 192,
}: AreaLineChartProps) {
  const gradientId = useId().replace(/:/g, "");

  if (!data.length) return null;

  const width = 480;
  const padX = 24;
  const padTop = 16;
  const padBottom = 28;
  const chartW = width - padX * 2;
  const chartH = height - padTop - padBottom;
  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value));
  const range = max - min || 1;
  const denominator = Math.max(data.length - 1, 1);

  const coords = data.map((point, index) => ({
    ...point,
    x: padX + (index / denominator) * chartW,
    y: padTop + chartH - ((point.value - min) / range) * chartH,
  }));

  const line = coords.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${padX},${padTop + chartH} ${line} ${padX + chartW},${padTop + chartH}`;

  return (
    <div className={cn("w-full rounded-xl bg-transparent", className)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-48 w-full bg-transparent"
        preserveAspectRatio="none"
        role="img"
        aria-label="Revenue trend chart"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.35" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {[0.25, 0.5, 0.75].map((ratio) => (
          <line
            key={ratio}
            x1={padX}
            x2={padX + chartW}
            y1={padTop + chartH * ratio}
            y2={padTop + chartH * ratio}
            className="stroke-border"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        ))}

        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {coords.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="4" fill="var(--card)" stroke={color} strokeWidth="2" />
            <text
              x={point.x}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted text-[11px]"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

interface BarChartProps {
  data: { label: string; value: number; color?: string }[];
  className?: string;
  formatValue?: (value: number) => string;
}

export function BarChart({ data, className, formatValue }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("flex h-52 gap-3 rounded-xl bg-transparent", className)}>
      {data.map((item, index) => {
        const heightPercent = Math.max((item.value / max) * 100, 8);

        return (
          <div key={`${item.label}-${index}`} className="flex h-full min-w-0 flex-1 flex-col">
            <span className="mb-2 text-center text-xs font-medium text-muted">
              {formatValue ? formatValue(item.value) : item.value}
            </span>
            <div className="flex flex-1 items-end rounded-lg bg-surface/50 p-1">
              <div
                className="w-full rounded-md transition-all"
                style={{
                  height: `${heightPercent}%`,
                  backgroundColor: item.color ?? "var(--primary)",
                }}
              />
            </div>
            <span className="mt-2 text-center text-xs text-muted">{item.label}</span>
          </div>
        );
      })}
    </div>
  );
}

interface StatusBarChartProps {
  data: { label: string; count: number; color: string }[];
  className?: string;
}

export function StatusBarChart({ data, className }: StatusBarChartProps) {
  const total = data.reduce((sum, d) => sum + d.count, 0) || 1;

  return (
    <div className={cn("space-y-4 rounded-xl bg-transparent", className)}>
      {data.map((item, index) => (
        <div key={`${item.label}-${index}`}>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 font-medium text-foreground">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color }}
              />
              {item.label}
            </span>
            <span className="font-semibold text-foreground">{item.count}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-background ring-1 ring-border">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${(item.count / total) * 100}%`,
                backgroundColor: item.color,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** @deprecated Use StatusBarChart */
export function DonutChart({ data, className }: { data: StatusBarChartProps["data"]; className?: string }) {
  return <StatusBarChart data={data} className={className} />;
}
