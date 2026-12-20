"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CoreAnalysis } from "@/lib/numbers/numberEngine";
import { LOCALES, type DictKey } from "@/lib/i18n/dictionary";
import { useT } from "./useT";
import { CopyButton } from "./primitives";

export interface LanguageDeckProps {
  core: CoreAnalysis;
  locale: "en" | "ar" | "fr" | "hi";
  onLocaleChange: (locale: "en" | "ar" | "fr" | "hi") => void;
  t: (key: DictKey) => string;
}

interface SpeechState {
  locale: string | null;
  supported: boolean;
}

/**
 * Four language cards for the same quantity, with native-digit
 * rendering and Web Speech pronounce buttons.
 */
export default function LanguageDeck({
  core,
  locale,
  onLocaleChange,
  t,
}: LanguageDeckProps) {
  const [speech, setSpeech] = useState<SpeechState>({
    locale: null,
    supported: true,
  });
  const [speaking, setSpeaking] = useState<string | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeech({ locale: null, supported: false });
      return;
    }
    const load = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", load);
    };
  }, []);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(null);
  }, []);

  const pronounce = useCallback(
    (target: "en" | "ar" | "fr" | "hi", text: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setSpeech({ locale: target, supported: false });
        return;
      }
      window.speechSynthesis.cancel();
      const meta = LOCALES.find((item) => item.code === target);
      const voices = voicesRef.current;
      const voice =
        voices.find((item) => item.lang === meta?.speechLang) ??
        voices.find((item) => item.lang.startsWith(target));
      const utterance = new SpeechSynthesisUtterance(text);
      if (voice) utterance.voice = voice;
      utterance.lang = meta?.speechLang ?? target;
      utterance.rate = 0.95;
      utterance.onend = () => setSpeaking(null);
      utterance.onerror = () => setSpeaking(null);
      setSpeaking(target);
      window.speechSynthesis.speak(utterance);
    },
    [],
  );

  const beyond = !core.words[locale].supported;

  const cards = useMemo(
    () =>
      LOCALES.map((meta) => {
        const words = core.words[meta.code];
        return { meta, words };
      }),
    [core.words],
  );

  return (
    <div>
      {/* Locale switcher */}
      <div className="mb-6 flex flex-wrap items-center gap-2" role="tablist">
        {LOCALES.map((meta) => (
          <button
            key={meta.code}
            type="button"
            role="tab"
            aria-selected={locale === meta.code}
            onClick={() => onLocaleChange(meta.code)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-all duration-200 ${
              locale === meta.code
                ? "border-transparent bg-ink text-obsidian"
                : "border-hairline bg-surface text-ink-dim hover:text-ink"
            } ${meta.fontClass}`}
          >
            {meta.label}
          </button>
        ))}
      </div>

      {/* Active card */}
      <AnimatePresence mode="wait" initial={false}>
        {cards
          .filter((card) => card.meta.code === locale)
          .map((card) => (
            <motion.article
              key={card.meta.code}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              dir={card.meta.dir}
              className={`glass panel-line relative overflow-hidden rounded-lg p-8 md:p-10 ${card.meta.fontClass}`}
            >
              <p className="text-xs uppercase tracking-[0.22em] text-ink-faint">
                {card.meta.english} · {t("language.words")}
              </p>

              {beyond ? (
                <p className="mt-6 font-display text-2xl leading-snug text-ink-dim md:text-3xl">
                  {t("language.beyondTitle")}
                </p>
              ) : (
                <p className="mt-6 font-display text-2xl leading-snug text-ink md:text-4xl">
                  {card.words.text}
                </p>
              )}

              <div className="mt-8 flex flex-wrap items-center gap-3" dir="ltr">
                {card.meta.code === locale && !beyond ? (
                  speaking === card.meta.code ? (
                    <button
                      type="button"
                      onClick={stop}
                      className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-4 py-1.5 text-xs text-ink"
                    >
                      <span className="flex items-end gap-0.5" aria-hidden="true">
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="animate-wave h-3 w-0.5 origin-bottom bg-ink"
                            style={{ animationDelay: `${bar * 0.12}s` }}
                          />
                        ))}
                      </span>
                      {t("language.stop")}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => pronounce(card.meta.code, card.words.text)}
                      className="inline-flex items-center gap-2 rounded-full border border-hairline bg-surface px-4 py-1.5 text-xs text-ink-dim transition-colors hover:text-ink"
                    >
                      <span aria-hidden="true">▶</span>
                      {t("language.pronounce")}
                    </button>
                  )
                ) : null}

                {!speech.supported && speech.locale === card.meta.code ? (
                  <span className="text-xs text-ink-faint">{t("language.fallback")}</span>
                ) : null}

                <CopyButton
                  value={card.words.text}
                  copyLabel={t("language.copyWords")}
                  copiedLabel={t("ui.copied")}
                  className={card.meta.dir === "rtl" ? "font-sans" : ""}
                />
              </div>

              <div className="mt-6 border-t border-hairline pt-5" dir="ltr">
                <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                  {t("language.native")}
                </p>
                <p className="numeric mt-1 font-mono text-lg text-ink-dim">
                  {core.localized[card.meta.code]}
                </p>
              </div>

              {beyond ? (
                <p className="mt-4 text-xs text-ink-faint" dir="ltr">
                  {t("language.outOfRange")}
                </p>
              ) : null}
            </motion.article>
          ))}
      </AnimatePresence>
    </div>
  );
}
