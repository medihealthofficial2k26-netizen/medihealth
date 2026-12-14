"use client";

import { usePreferencesStore } from "@/store/preferences.store";
import { getTranslation, type TranslationKey } from "@/i18n";

export function useTranslation() {
  const locale = usePreferencesStore((s) => s.locale);

  const t = (key: TranslationKey) => getTranslation(locale, key);

  return { t, locale };
}
