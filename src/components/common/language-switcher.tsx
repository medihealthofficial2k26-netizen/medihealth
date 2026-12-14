"use client";

import { Globe, ChevronDown } from "lucide-react";
import { usePreferencesStore, type Locale } from "@/store/preferences.store";
import { useTranslation } from "@/hooks/use-translation";

const OPTIONS: { value: Locale; labelKey: "language.en" | "language.bn" }[] = [
  { value: "en", labelKey: "language.en" },
  { value: "bn", labelKey: "language.bn" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const locale = usePreferencesStore((s) => s.locale);
  const setLocale = usePreferencesStore((s) => s.setLocale);
  const { t } = useTranslation();

  return (
    <div className={`relative inline-flex items-center ${className || ""}`}>
      <Globe className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
      <select
        value={locale}
        onChange={(e) => setLocale(e.target.value as Locale)}
        className="h-8.5 appearance-none rounded-lg border border-border/80 bg-surface/60 pl-8 pr-7 text-xs font-medium text-foreground outline-none transition hover:bg-surface hover:border-border focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
        aria-label={t("language.label")}
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value} className="bg-card text-foreground">
            {t(option.labelKey)}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-muted-foreground opacity-70" />
    </div>
  );
}
