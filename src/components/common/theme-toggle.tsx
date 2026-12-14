"use client";

import { Moon, Sun } from "lucide-react";
import { usePreferencesStore } from "@/store/preferences.store";
import { useTranslation } from "@/hooks/use-translation";

export function ThemeToggle({ className }: { className?: string }) {
  const theme = usePreferencesStore((s) => s.theme);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const { t } = useTranslation();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={`h-8.5 w-8.5 inline-flex items-center justify-center rounded-lg border border-border/80 bg-surface/60 text-muted-foreground transition hover:bg-surface hover:text-foreground hover:border-border cursor-pointer ${className || ""}`}
      aria-label={t("theme.toggle")}
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
