"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";
import type { CoreAnalysis } from "@/lib/numbers/numberEngine";
import type { DictKey } from "@/lib/i18n/dictionary";
import { toNativeDigits } from "@/lib/numbers/format";
import { Chip, CopyButton, MagneticButton } from "./primitives";
import type { Discovery, Preset } from "@/lib/numbers/discoveries";

export interface CommandConsoleProps {
  input: string;
  onInputChange: (value: string) => void;
  core: CoreAnalysis | null;
  pending: boolean;
  locale: "en" | "ar" | "fr" | "hi";
  t: (key: DictKey) => string;
  presets: Preset[];
  activePreset: string | null;
  onPreset: (value: string) => void;
  onSurprise: () => void;
  onSubmit: () => void;
  story: Discovery | null;
  onStep: (direction: 1 | -1) => void;
}

/**
 * The command console: a huge mono input, a live digit ribbon,
 * scale-jump presets and the magnetic Surprise me action.
 */
export default function CommandConsole({
  input,
  onInputChange,
  core,
  pending,
  locale,
  t,
  presets,
  activePreset,
  onPreset,
  onSurprise,
  onSubmit,
  story,
  onStep,
}: CommandConsoleProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();

  // Press "/" anywhere to focus the console.
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "/" && document.activeElement !== inputRef.current) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const digits = core
    ? toNativeDigits(core.formatted, locale).slice(0, 26)
    : null;
  const overflow = core ? core.formatted.length > 26 : false;

  const badges = core
    ? [
        `${core.digits} ${t("console.digits")}`,
        t(`console.${core.sign}`),
        core.isInteger ? t("console.integer") : t("console.decimal"),
        core.magnitude.name,
      ]
    : [];

  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Label row */}
      <div className="mb-3 flex items-center justify-between text-xs text-ink-faint">
        <label htmlFor="numeria-console" className="uppercase tracking-[0.2em]">
          {t("console.label")}
        </label>
        <span className="hidden items-center gap-1.5 md:inline-flex">
          <kbd className="rounded border border-hairline bg-surface px-1.5 py-0.5 font-mono text-[10px]">
            /
          </kbd>
          {t("console.shortcut")}
        </span>
      </div>

      {/* Input shell */}
      <div className="glass-strong panel-line relative rounded-lg px-5 py-6 md:px-8 md:py-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onStep(-1)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-dim transition-colors hover:text-ink md:flex"
            aria-label="÷10"
          >
            ÷10
          </button>

          <input
            ref={inputRef}
            id="numeria-console"
            value={input}
            onChange={(event) => onInputChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur();
                onSubmit();
              }
            }}
            placeholder={t("console.placeholder")}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            dir="ltr"
            aria-label={t("console.label")}
            className="numeric min-w-0 flex-1 bg-transparent text-center font-mono text-3xl text-ink outline-none placeholder:text-ink-faint md:text-5xl"
          />

          <button
            type="button"
            onClick={() => onStep(1)}
            className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-hairline text-ink-dim transition-colors hover:text-ink md:flex"
            aria-label="×10"
          >
            ×10
          </button>
        </div>

        {/* Digit ribbon */}
        <div className="mt-5 overflow-hidden" aria-hidden="true">
          {digits ? (
            <div className="flex justify-center gap-[0.35em] font-mono text-sm text-ink-dim md:text-base">
              <AnimatePresence initial={false} mode="popLayout">
                {digits.split("").map((char, index) => (
                  <motion.span
                    key={`${index}-${char}`}
                    initial={reduced ? false : { y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: char === "," || char === "." ? 0.45 : 1 }}
                    exit={reduced ? undefined : { y: -12, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className={char === "," || char === "." ? "text-ink-faint" : ""}
                  >
                    {char}
                  </motion.span>
                ))}
              </AnimatePresence>
              {overflow ? <span className="text-ink-faint">…</span> : null}
            </div>
          ) : (
            <p className="text-center font-mono text-sm text-ink-faint">
              {t("console.empty")}
            </p>
          )}
        </div>
      </div>

      {/* Status line */}
      <div className="mt-3 min-h-6 text-center text-xs">
        {pending ? (
          <p className="text-ink-faint">{t("ui.loading")}</p>
        ) : core ? null : (
          <p className="text-ink-faint">{t("console.invalid")}</p>
        )}
      </div>

      {/* Badges */}
      {badges.length > 0 ? (
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-hairline bg-surface px-3 py-1 text-xs text-ink-dim"
            >
              {badge}
            </span>
          ))}
        </div>
      ) : null}

      {/* Presets + surprise */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {presets.map((preset) => (
          <Chip
            key={preset.value}
            active={activePreset === preset.value}
            onClick={() => onPreset(preset.value)}
          >
            {preset.label}
          </Chip>
        ))}
        <MagneticButton
          type="button"
          onClick={onSurprise}
          className="mt-1 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-obsidian shadow-[0_0_24px_rgba(255,255,255,0.14)] transition-shadow hover:shadow-[0_0_36px_rgba(255,255,255,0.24)]"
        >
          {t("console.surprise")}
          {story ? (
            <span
              className="rounded-full bg-obsidian/10 px-2 py-0.5 text-[11px]"
              title={story.title}
            >
              {story.kind}
            </span>
          ) : null}
        </MagneticButton>
      </div>

      {/* Readout */}
      {core ? (
        <div className="mt-8 space-y-3">
          <div className="flex flex-col items-center gap-3">
            <p className="numeric text-center font-mono text-xl text-ink md:text-2xl">
              {toNativeDigits(core.formatted, locale)}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <CopyButton
                value={core.normalized}
                copyLabel={t("console.copyNumber")}
                copiedLabel={t("ui.copied")}
              />
              <CopyButton
                value={core.compact}
                copyLabel={t("console.copyCompact")}
                copiedLabel={t("ui.copied")}
              />
              <CopyButton
                value={core.scientific.text}
                copyLabel={t("console.copyScientific")}
                copiedLabel={t("ui.copied")}
              />
            </div>
          </div>

          <div className="mx-auto grid max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { label: t("console.standard"), value: core.formatted },
              { label: t("console.compact"), value: core.compact },
              {
                label: t("console.scientific"),
                value: toNativeDigits(core.scientific.unicode, locale),
              },
            ].map((form) => (
              <div
                key={form.label}
                className="glass rounded-sm border border-hairline px-4 py-3 text-center"
              >
                <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                  {form.label}
                </p>
                <p className="numeric mt-1 truncate font-mono text-sm text-ink" title={form.value}>
                  {form.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
