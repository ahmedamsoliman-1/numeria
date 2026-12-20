"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import {
  DICTIONARIES,
  type DictKey,
} from "@/lib/i18n/dictionary";
import type { NumberModel } from "@/lib/numbers/numberEngine";
import type { Locale } from "@/lib/i18n/dictionary";
import { toNativeDigits } from "@/lib/numbers/format";
import { CopyButton } from "./primitives";

export interface CollectibleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  model: NumberModel;
  locale: Locale;
  t: (key: DictKey) => string;
}

const CLASSIFICATION_KEYS: Record<string, DictKey> = {
  even: "module.math.even",
  odd: "module.math.odd",
  palindrome: "module.math.palindrome",
  fibonacci: "module.math.fibonacci",
  square: "module.math.square",
  cube: "module.math.cube",
  harshad: "module.math.harshad",
  happy: "module.math.happy",
  narcissistic: "module.math.narcissistic",
  abundant: "module.math.abundant",
  perfect: "module.math.perfect",
  deficient: "module.math.deficient",
};

/**
 * Modal with a holographic collectible card, downloadable as PNG
 * via html-to-image and copyable as text.
 */
export default function CollectibleModal({
  open,
  onOpenChange,
  model,
  locale,
  t,
}: CollectibleModalProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"idle" | "rendering" | "error">("idle");
  const [downloaded, setDownloaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onOpenChange(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onOpenChange, open]);

  const dict = DICTIONARIES[locale] ?? DICTIONARIES.en;
  const words = model.core.words.en.text;
  const factors = model.deep.factorization;
  const factorText = factors && factors.factors.length > 0
    ? factors.factors
        .map((factor) =>
          factor.exponent === 1
            ? factor.prime
            : `${factor.prime}^${factor.exponent}`,
        )
        .join(" × ")
    : null;

  const traits = model.deep.classifications
    .filter((classification) => classification.value)
    .map((classification) => dict[CLASSIFICATION_KEYS[classification.id]])
    .slice(0, 4);

  const handleDownload = useCallback(async () => {
    const node = cardRef.current;
    if (!node) return;
    setState("rendering");
    try {
      const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true });
      const link = document.createElement("a");
      const safe = model.core.normalized.replace(/[^0-9a-zA-Z]/g, "").slice(0, 24) || "number";
      link.download = `numeria-${safe}.png`;
      link.href = dataUrl;
      link.click();
      setDownloaded(true);
      setState("idle");
    } catch {
      setState("error");
    }
  }, [model.core.normalized]);

  const summary = [
    `${model.core.formatted} — ${model.core.compact}`,
    model.core.magnitude.name,
    words,
    factorText ? `${t("module.card.factor")}: ${factorText}` : null,
    traits.length > 0 ? `${t("module.card.classifications")}: ${traits.join(", ")}` : null,
    `${t("module.card.composed")} · numeria`,
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable: no-op.
    }
  }, [summary]);

  const share = useCallback(async () => {
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: `Numeria — ${model.core.formatted}`,
          text: summary,
        });
        return;
      } catch {
        // Share cancelled or unavailable: fall through to copy.
      }
    }
    await handleCopy();
  }, [handleCopy, model.core.formatted, summary]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t("module.card.title")}
      onClick={() => onOpenChange(false)}
    >
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-lg p-6 md:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="font-display text-2xl text-ink">{t("module.card.title")}</h3>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-full border border-hairline bg-surface px-3 py-1 text-xs text-ink-dim hover:text-ink"
            aria-label={t("ui.close")}
          >
            ✕ {t("ui.close")}
          </button>
        </div>

        {/* The collectible card itself */}
        <div ref={cardRef} className="holographic-border rounded-xl bg-obsidian-soft p-8 text-center">
          <p className="text-[10px] uppercase tracking-[0.3em] text-ink-faint">
            {t("module.card.edition")}
          </p>
          <p className="numeric mt-4 break-all font-mono text-2xl text-ink md:text-3xl">
            {toNativeDigits(model.core.formatted, locale)}
          </p>
          <p className="mt-2 text-sm text-ink-dim">
            {model.core.compact} · {model.core.magnitude.name}
          </p>
          <p className="mx-auto mt-5 max-w-sm font-display text-base leading-snug text-ink-dim">
            “{words}”
          </p>
          {factorText ? (
            <p className="numeric mt-5 font-mono text-xs text-ink-faint">
              {factorText}
            </p>
          ) : null}
          {traits.length > 0 ? (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {traits.map((trait) => (
                <span
                  key={trait}
                  className="rounded-full border border-hairline px-2.5 py-0.5 text-[10px] text-ink-dim"
                >
                  {trait}
                </span>
              ))}
            </div>
          ) : null}
          <p className="mt-6 text-[10px] uppercase tracking-[0.25em] text-ink-faint">
            {t("module.card.composed")}
          </p>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={state === "rendering"}
            className="rounded-full bg-ink px-4 py-2 text-xs font-medium text-obsidian disabled:opacity-60"
          >
            {state === "rendering" ? t("module.card.generating") : t("module.card.download")}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs text-ink-dim hover:text-ink"
          >
            {copied ? `✓ ${t("module.card.copied")}` : t("module.card.copy")}
          </button>
          <button
            type="button"
            onClick={share}
            className="rounded-full border border-hairline bg-surface px-4 py-2 text-xs text-ink-dim hover:text-ink"
          >
            {t("module.card.share")}
          </button>
        </div>

        {downloaded ? (
          <p className="mt-3 text-center text-xs text-ink-faint">
            {t("module.card.downloaded")}
          </p>
        ) : null}
        {state === "error" ? (
          <p className="mt-3 text-center text-xs text-ink-faint">{t("module.card.error")}</p>
        ) : null}
      </div>
    </div>
  );
}
