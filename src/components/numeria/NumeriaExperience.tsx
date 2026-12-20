"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type CSSProperties,
} from "react";
import type { CoreAnalysis, NumberModel } from "@/lib/numbers/numberEngine";
import {
  analyzeNumberCore,
  analyzeNumberDeep,
} from "@/lib/numbers/numberEngine";
import { parseNumberInput } from "@/lib/numbers/parse";
import Big from "@/lib/numbers/big";
import { getEnergyPalette } from "@/lib/energy";
import {
  DICTIONARIES,
  LOCALES,
  LOCALE_MAP,
  isRtl,
  type Locale,
} from "@/lib/i18n/dictionary";
import { PRESETS, pickDiscovery, type Discovery } from "@/lib/numbers/discoveries";
import { toNativeDigits } from "@/lib/numbers/format";
import { translate } from "./useT";
import CommandConsole from "./CommandConsole";
import MagnitudeLadder from "./MagnitudeLadder";
import LanguageDeck from "./LanguageDeck";
import AnatomyBento from "./AnatomyBento";
import AmbientStage from "./ambient/AmbientStage";
import { SectionHeading } from "./primitives";

export interface NumeriaExperienceProps {
  initial: NumberModel | null;
  initialRaw: string;
}

const LOCALE_STORAGE_KEY = "numeria.locale";

/**
 * The interactive shell: owns the number, locale and discovery state,
 * runs core analysis on every keystroke and debounces the deep pass.
 */
export default function NumeriaExperience({
  initial,
  initialRaw,
}: NumeriaExperienceProps) {
  const router = useRouter();
  const reduced = useReducedMotion();

  const [raw, setRaw] = useState(initialRaw);
  const [locale, setLocale] = useState<Locale>("en");
  const [model, setModel] = useState<NumberModel | null>(initial);
  const [lastKey, setLastKey] = useState(
    initial ? `${initial.core.normalized}:en` : "",
  );
  const [pending, setPending] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const [story, setStory] = useState<Discovery | null>(null);
  const [shareCopied, setShareCopied] = useState(false);

  const t = useCallback((key: Parameters<typeof translate>[1]) => {
    return translate(locale, key);
  }, [locale]);

  /* ------------------------------ core pass ----------------------------- */

  const core: CoreAnalysis | null = useMemo(() => {
    try {
      const parsed = parseNumberInput(raw);
      if (!parsed) return null;
      return analyzeNumberCore(parsed);
    } catch {
      return null;
    }
  }, [raw]);

  // The displayed core: the live one, or the last good one while invalid.
  const displayCore = core ?? model?.core ?? null;

  /* ------------------------------ deep pass ----------------------------- */

  useEffect(() => {
    if (!core) return;
    const key = `${core.normalized}:${locale}`;
    if (key === lastKey) return;
    setPending(true);
    const handle = window.setTimeout(() => {
      try {
        setModel({ core, deep: analyzeNumberDeep(core, { locale }) });
        setLastKey(key);
      } finally {
        setPending(false);
      }
    }, 170);
    return () => window.clearTimeout(handle);
  }, [core, locale, lastKey]);

  /* --------------------------- environment sync ------------------------- */

  // Restore the preferred locale once on mount.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved && LOCALES.some((meta) => meta.code === saved)) {
        setLocale(saved as Locale);
      }
    } catch {
      // Storage blocked: default locale stays.
    }
  }, []);

  useEffect(() => {
    const meta = LOCALE_MAP[locale];
    document.documentElement.lang = locale;
    document.documentElement.dir = meta.dir;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    } catch {
      // Storage blocked: no persistence.
    }
  }, [locale]);

  // Keep the address bar in sync once the user starts exploring.
  useEffect(() => {
    if (!interacted || !model) return;
    const next = `/number/${model.core.normalized}`;
    if (window.location.pathname !== next) {
      window.history.replaceState(null, "", next);
    }
  }, [interacted, model]);

  /* ------------------------------ handlers ------------------------------ */

  const handleInput = useCallback((value: string) => {
    setInteracted(true);
    setRaw(value);
  }, []);

  const handleSubmit = useCallback(() => {
    const parsed = parseNumberInput(raw);
    if (!parsed) return;
    const target = `/number/${parsed.toFixed()}`;
    if (window.location.pathname === target) return;
    router.push(target);
  }, [raw, router]);

  const handleStep = useCallback(
    (direction: 1 | -1) => {
      if (!displayCore) return;
      try {
        const value = new Big(displayCore.normalized);
        const next = direction > 0 ? value.times(10) : value.div(10);
        setInteracted(true);
        setRaw(next.toFixed());
      } catch {
        // Overflow guard: ignore.
      }
    },
    [displayCore],
  );

  const handlePreset = useCallback((value: string) => {
    setInteracted(true);
    setRaw(value);
  }, []);

  const handleSurprise = useCallback(() => {
    const pick = pickDiscovery(displayCore?.normalized ?? "");
    setStory(pick);
    setInteracted(true);
    setRaw(pick.value);
  }, [displayCore]);

  const handleExponentPick = useCallback((log10: number) => {
    setInteracted(true);
    setRaw(`1e${Math.round(log10)}`);
  }, []);

  const handleShare = useCallback(async () => {
    const value = displayCore?.normalized ?? raw;
    const url = `${window.location.origin}/number/${encodeURIComponent(value)}`;
    const dict = DICTIONARIES[locale] ?? DICTIONARIES.en;
    const title = dict["share.title"].replace("{number}", value);
    const text = dict["share.text"]
      .replace("{number}", displayCore?.compact ?? value)
      .replace("{compact}", displayCore?.magnitude.name ?? "");

    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // Cancelled: fall through to clipboard.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 1800);
    } catch {
      // Clipboard blocked: nothing else to do.
    }
  }, [displayCore, locale, raw]);

  /* ------------------------------- visuals ------------------------------ */

  const palette = useMemo(
    () => getEnergyPalette(displayCore?.log10 ?? 9),
    [displayCore?.log10],
  );

  const style = {
    "--energy-primary": palette.primary,
    "--energy-secondary": palette.secondary,
    "--energy-glow": palette.glow,
  } as CSSProperties;

  const activePreset = useMemo(() => {
    if (!displayCore) return null;
    const match = PRESETS.find((preset) => preset.value === displayCore.normalized);
    return match?.value ?? null;
  }, [displayCore]);

  const reveal = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 28 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-80px" },
        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <div
      className={`min-h-screen bg-obsidian text-ink ${
        locale === "ar" ? "font-arabic" : locale === "hi" ? "font-hindi" : ""
      }`}
      style={style}
    >
      <a
        href="#engine"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-obsidian"
      >
        {t("nav.skip")}
      </a>

      {/* -------------------------------- nav -------------------------------- */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-obsidian/70 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
          <a href="#engine" className="flex items-center gap-2.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: palette.primary }}
              aria-hidden="true"
            />
            <span className="font-display text-lg tracking-wide text-ink">
              Numeria
            </span>
          </a>

          <div className="flex items-center gap-1.5 text-xs text-ink-dim md:gap-4 md:text-sm">
            <a href="#scale" className="rounded-full px-2.5 py-1.5 hover:text-ink">
              {t("nav.scale")}
            </a>
            <a href="#language" className="rounded-full px-2.5 py-1.5 hover:text-ink">
              {t("nav.language")}
            </a>
            <a href="#anatomy" className="rounded-full px-2.5 py-1.5 hover:text-ink">
              {t("nav.anatomy")}
            </a>
            <button
              type="button"
              onClick={handleShare}
              className="rounded-full border border-hairline bg-surface px-3 py-1.5 text-ink-dim transition-colors hover:text-ink"
            >
              {shareCopied ? t("nav.shareCopied") : t("nav.share")}
            </button>
          </div>
        </nav>
      </header>

      <main>
        {/* ------------------------------- hero ------------------------------- */}
        <section id="engine" className="relative overflow-hidden px-5 pb-24 pt-16 md:pt-24">
          {/* Atmosphere */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div
              className="absolute inset-x-0 top-[-20%] h-[70vh] opacity-40 blur-3xl"
              style={{
                background: `radial-gradient(ellipse at 50% 40%, ${palette.glow}, transparent 65%)`,
              }}
            />
            <div className="noise-overlay" />
            <div className="vignette" />
            <div className="absolute inset-0">
              <AmbientStage
                glow={palette.primary}
                accent={palette.secondary}
                intensity={palette.intensity * 100}
              />
            </div>
          </div>

          <div className="relative mx-auto max-w-5xl">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-center"
            >
              <p className="mb-5 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.3em] text-ink-dim">
                <span className="h-px w-10 bg-hairline" aria-hidden="true" />
                {t("hero.eyebrow")}
                <span className="h-px w-10 bg-hairline" aria-hidden="true" />
              </p>

              <h1 className="font-display text-5xl leading-[0.95] tracking-tight text-ink md:text-8xl">
                {t("hero.title.a")}{" "}
                <span className="italic text-ink-dim">{t("hero.title.b")}</span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-ink-dim md:text-lg">
                {t("hero.sub")}
              </p>

              <p className="mx-auto mt-3 max-w-2xl text-xs text-ink-faint">
                {t("hero.hint")}
              </p>

              <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-ink-faint">
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: palette.primary, boxShadow: `0 0 10px ${palette.glow}` }}
                  aria-hidden="true"
                />
                {t("hero.energy")}: {palette.label}
                {displayCore ? ` · ${displayCore.magnitude.name}` : null}
              </div>
            </motion.div>

            <div className="mt-12">
              <CommandConsole
                input={raw}
                onInputChange={handleInput}
                core={displayCore}
                pending={pending}
                locale={locale}
                t={t}
                presets={PRESETS}
                activePreset={activePreset}
                onPreset={handlePreset}
                onSurprise={handleSurprise}
                story={story}
                onStep={handleStep}
                onSubmit={handleSubmit}
              />
            </div>
          </div>
        </section>

        {/* ------------------------------ magnitude ---------------------------- */}
        <motion.section
          id="scale"
          className="mx-auto max-w-6xl px-5 py-20"
          {...reveal}
        >
          <SectionHeading
            index={t("section.magnitude.index")}
            label={t("section.magnitude.label")}
            title={t("section.magnitude.title")}
            body={t("section.magnitude.body")}
          />
          <MagnitudeLadder
            core={displayCore}
            locale={locale}
            t={t}
            onExponentPick={handleExponentPick}
            onAnchorPick={handleExponentPick}
          />
        </motion.section>

        {/* ------------------------------- language ---------------------------- */}
        <motion.section
          id="language"
          className="mx-auto max-w-6xl px-5 py-20"
          {...reveal}
        >
          <SectionHeading
            index={t("section.language.index")}
            label={t("section.language.label")}
            title={t("section.language.title")}
            body={t("section.language.body")}
          />
          {displayCore ? (
            <LanguageDeck
              core={displayCore}
              locale={locale}
              onLocaleChange={setLocale}
              t={t}
            />
          ) : (
            <p className="text-sm text-ink-faint">{t("console.empty")}</p>
          )}
        </motion.section>

        {/* ------------------------------- anatomy ----------------------------- */}
        <motion.section
          id="anatomy"
          className="mx-auto max-w-6xl px-5 py-20"
          {...reveal}
        >
          <SectionHeading
            index={t("section.anatomy.index")}
            label={t("section.anatomy.label")}
            title={t("section.anatomy.title")}
            body={t("section.anatomy.body")}
          />
          {model && displayCore && model.core.normalized === displayCore.normalized ? (
            <AnatomyBento model={model} locale={locale} t={t} />
          ) : (
            <div className="glass rounded-lg p-10 text-center text-sm text-ink-faint">
              {t("ui.loading")}
            </div>
          )}
        </motion.section>
      </main>

      {/* -------------------------------- footer ------------------------------ */}
      <footer className="border-t border-hairline px-5 py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 text-center">
          <p className="font-display text-2xl text-ink">{t("footer.tagline")}</p>
          <p className="max-w-xl text-xs leading-relaxed text-ink-faint">
            {t("footer.note")}
          </p>
          <div className="mt-2 flex items-center gap-3 text-[11px] text-ink-faint">
            <span>{t("footer.made")}</span>
            <span aria-hidden="true">·</span>
            <span className="numeric">
              {displayCore
                ? toNativeDigits(displayCore.compact, locale)
                : t("footer.rights")}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
