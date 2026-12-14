"use client";

import { useEffect } from "react";
import { usePreferencesStore } from "@/store/preferences.store";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = usePreferencesStore((s) => s.theme);
  const locale = usePreferencesStore((s) => s.locale);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.lang = locale;
    root.style.colorScheme = theme;
  }, [theme, locale]);

  return <>{children}</>;
}
