"use client";

import { DICTIONARIES, type DictKey, type Locale } from "@/lib/i18n/dictionary";

/** Translation helper bound to a locale, falling back to English. */
export function translate(locale: Locale, key: DictKey): string {
  return DICTIONARIES[locale]?.[key] ?? DICTIONARIES.en[key];
}

export function useT(locale: Locale) {
  return (key: DictKey) => translate(locale, key);
}
