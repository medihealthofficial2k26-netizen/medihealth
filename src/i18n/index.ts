import en from "./locales/en.json";
import bn from "./locales/bn.json";

export const LOCALES = ["en", "bn"] as const;
export type Locale = (typeof LOCALES)[number];

export type TranslationValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | TranslationValue[]
  | { [key: string]: TranslationValue };

export type DeepStringRecord = {
  [key: string]: TranslationValue;
};

const translations: Record<Locale, Record<string, any>> = { en, bn };

export type TranslationKey = string;

function resolve(obj: Record<string, any>, path: string): string | undefined {
  const parts = path.split(".");
  let current: any = obj;

  for (const part of parts) {
    if (current === undefined || current === null || typeof current === "string") return undefined;
    current = current[part];
  }

  return typeof current === "string" ? current : undefined;
}

export function getTranslation(locale: Locale, key: TranslationKey): string {
  return resolve(translations[locale], key) ?? resolve(translations.en, key) ?? key;
}
