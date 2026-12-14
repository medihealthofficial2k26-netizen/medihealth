"use client";

import { LanguageSwitcher } from "./language-switcher";
import { ThemeToggle } from "./theme-toggle";

export function PreferenceControls({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className || ""}`}>
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  );
}
