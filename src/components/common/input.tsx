import { cn } from "@/lib/utils";
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  leftIcon?: React.ReactNode;
  rightElement?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, leftIcon, rightElement, ...props }, ref) => {
    return (
      <div className={cn("relative flex items-center", className)}>
        {leftIcon && (
          <span className="pointer-events-none absolute left-3 text-muted">
            {leftIcon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            "h-10 w-full rounded-xl border border-border bg-surface px-3 text-sm text-foreground placeholder:text-muted outline-none transition focus:border-primary focus:bg-card focus:ring-2 focus:ring-primary/20",
            leftIcon && "pl-10",
            rightElement && "pr-16",
          )}
          {...props}
        />
        {rightElement && (
          <span className="absolute right-3 flex items-center">
            {rightElement}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
