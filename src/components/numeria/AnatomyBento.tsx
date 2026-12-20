"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import type { NumberModel } from "@/lib/numbers/numberEngine";
import type { DictKey } from "@/lib/i18n/dictionary";
import { toNativeDigits } from "@/lib/numbers/format";
import { SpotlightCard } from "./primitives";
import CollectibleModal from "./CollectibleModal";
import type { Locale } from "@/lib/i18n/dictionary";

export interface AnatomyBentoProps {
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

const PRIMALITY_KEYS: Record<string, DictKey> = {
  prime: "module.math.primeYes",
  "probable-prime": "module.math.primeProbable",
  composite: "module.math.primeNo",
  unit: "module.math.one",
  zero: "module.math.one",
  "not-integer": "module.math.notInteger",
};

const TRIVIA_KIND_KEYS: Record<string, DictKey> = {
  constant: "module.trivia.constant",
  history: "module.trivia.history",
  curiosity: "module.trivia.curiosity",
  pattern: "module.trivia.pattern",
  scale: "module.trivia.scale",
};

function PanelTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-[11px] uppercase tracking-[0.22em] text-ink-faint">
      {children}
    </h3>
  );
}

/**
 * The Bento grid: physics, number theory, machine encoding,
 * cultural memory and the collectible card, as one specimen.
 */
export default function AnatomyBento({ model, locale, t }: AnatomyBentoProps) {
  const [cardOpen, setCardOpen] = useState(false);

  const { deep, core } = model;
  const factors = deep.factorization;
  const factorText =
    factors && factors.factors.length > 0
      ? factors.factors
          .map((factor) =>
            factor.exponent === 1
              ? factor.prime
              : `${factor.prime}^${factor.exponent}`,
          )
          .join(" × ")
      : null;

  const traits = deep.classifications
    .filter((classification) => classification.value)
    .map((classification) => ({
      id: classification.id,
      label: t(CLASSIFICATION_KEYS[classification.id]),
    }));

  const primalityKey = deep.primality
    ? PRIMALITY_KEYS[deep.primality.label]
    : "module.math.notInteger";

  return (
    <>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* A · Relativistic equivalents */}
        <SpotlightCard className="p-6 md:col-span-2">
          <PanelTitle>{t("module.relativistic.title")}</PanelTitle>
          <p className="mt-1 text-sm text-ink-faint">{t("module.relativistic.subtitle")}</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {deep.relativistic.map((group) => (
              <div key={group.id}>
                <p className="text-xs font-medium text-ink-dim">
                  {t(
                    group.id === "time"
                      ? "module.relativistic.time"
                      : group.id === "distance"
                        ? "module.relativistic.distance"
                        : "module.relativistic.stack",
                  )}
                </p>
                <p className="numeric mt-1 font-display text-xl text-ink">
                  {group.headline}
                </p>
                <ul className="mt-3 space-y-1.5">
                  {group.stats.map((stat) => (
                    <li
                      key={stat.id}
                      className="flex items-baseline justify-between gap-2 text-xs"
                    >
                      <span className="text-ink-faint">{t(stat.id as DictKey)}</span>
                      <span className="numeric font-mono text-ink-dim">{stat.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[10px] leading-relaxed text-ink-faint">
            {t("module.relativistic.note")}
          </p>
        </SpotlightCard>

        {/* B · Mathematical DNA */}
        <SpotlightCard className="p-6 md:row-span-2">
          <PanelTitle>{t("module.math.title")}</PanelTitle>
          <p className="mt-1 text-sm text-ink-faint">{t("module.math.subtitle")}</p>

          <div className="mt-6 space-y-5">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                {t("module.math.prime")}
              </p>
              <p className="mt-1 font-display text-xl text-ink">{t(primalityKey)}</p>
              {deep.primality && !deep.primality.deterministic ? (
                <p className="mt-1 text-[10px] text-ink-faint">
                  {t("module.math.primeProbable")}
                </p>
              ) : null}
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                {t("module.math.factorization")}
              </p>
              {factorText ? (
                <>
                  <p className="numeric mt-1 break-all font-mono text-sm leading-relaxed text-ink">
                    {factorText}
                  </p>
                  <div className="mt-2 flex items-center gap-2 text-[10px] text-ink-faint">
                    <span className="rounded-full border border-hairline px-2 py-0.5">
                      {factors?.complete
                        ? t("module.math.factorComplete")
                        : t("module.math.factorPartial")}
                    </span>
                    <span>{factors?.method}</span>
                  </div>
                  {!factors?.complete ? (
                    <p className="mt-2 text-[10px] leading-relaxed text-ink-faint">
                      {t("module.math.factorBudget")}
                      {factors?.remaining
                        ? ` · ${factors.remaining.length} ${t("console.digits")}`
                        : null}
                    </p>
                  ) : null}
                </>
              ) : (
                <p className="mt-1 text-sm text-ink-faint">
                  {core.isInteger
                    ? t("module.math.factorNone")
                    : t("module.math.notInteger")}
                </p>
              )}
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                {t("module.math.classifications")}
              </p>
              {traits.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {traits.map((trait) => (
                    <span
                      key={trait.id}
                      className="rounded-full border border-hairline bg-surface px-2.5 py-0.5 text-[11px] text-ink-dim"
                    >
                      {trait.label}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-1 text-sm text-ink-faint">{t("module.math.noTraits")}</p>
              )}
            </div>

            {deep.digitAnalytics ? (
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-ink-faint">
                  {t("module.math.frequency")}
                </p>
                <div className="mt-2 flex items-end gap-1.5" aria-hidden="true">
                  {deep.digitAnalytics.frequency.map((count, digit) => {
                    const max = Math.max(...deep.digitAnalytics!.frequency, 1);
                    return (
                      <div key={digit} className="flex flex-1 flex-col items-center gap-1">
                        <motion.div
                          initial={{ height: 0 }}
                          animate={{ height: `${(count / max) * 44 + 3}px` }}
                          transition={{ duration: 0.5, delay: digit * 0.03 }}
                          className="w-full rounded-sm bg-ink/60"
                        />
                        <span className="numeric font-mono text-[9px] text-ink-faint">
                          {toNativeDigits(String(digit), locale)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    { label: t("module.math.digitSum"), value: deep.digitAnalytics.sum },
                    { label: t("module.math.digitalRoot"), value: deep.digitAnalytics.root },
                    { label: t("module.math.distinct"), value: deep.digitAnalytics.distinct },
                  ].map((stat) => (
                    <div key={stat.label}>
                      <p className="numeric font-mono text-sm text-ink">
                        {toNativeDigits(String(stat.value), locale)}
                      </p>
                      <p className="text-[9px] uppercase tracking-[0.12em] text-ink-faint">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </SpotlightCard>

        {/* C · Machine encoding */}
        <SpotlightCard className="p-6 md:col-span-2">
          <PanelTitle>{t("module.encoding.title")}</PanelTitle>
          <p className="mt-1 text-sm text-ink-faint">{t("module.encoding.subtitle")}</p>

          {deep.encoding ? (
            <div className="mt-6 space-y-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                  {t("module.encoding.binary")}
                </p>
                <p className="numeric mt-1 max-h-20 overflow-y-auto break-all font-mono text-xs leading-relaxed text-ink-dim">
                  {deep.encoding.binary}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                    {t("module.encoding.octal")}
                  </p>
                  <p className="numeric mt-1 break-all font-mono text-xs text-ink-dim">
                    {deep.encoding.octal}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                    {t("module.encoding.hex")}
                  </p>
                  <p className="numeric mt-1 break-all font-mono text-xs text-ink-dim">
                    {deep.encoding.hexadecimal}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                    {t("module.encoding.bits")}
                  </p>
                  <p className="numeric mt-1 font-mono text-xs text-ink-dim">
                    {toNativeDigits(String(deep.encoding.bitLength), locale)} ·{" "}
                    {toNativeDigits(String(deep.encoding.byteLength), locale)}{" "}
                    {t("module.encoding.bytes").toLowerCase()}
                  </p>
                </div>
              </div>

              <div className="border-t border-hairline pt-4">
                <p className="text-[10px] uppercase tracking-[0.15em] text-ink-faint">
                  {t("module.encoding.timestamp")}
                </p>
                {deep.timestamp.status === "valid" ? (
                  <>
                    <p className="mt-1 text-sm text-ink">
                      {deep.timestamp.label}
                    </p>
                    <p className="numeric mt-1 font-mono text-[11px] text-ink-faint">
                      {deep.timestamp.iso}
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-ink-faint">
                    {t("module.encoding.range")}
                  </p>
                )}
                {deep.timestamp.asMilliseconds ? (
                  <p className="mt-2 text-xs text-ink-dim">
                    {t("module.encoding.asMillis")}: {deep.timestamp.asMilliseconds}
                  </p>
                ) : null}
              </div>
            </div>
          ) : (
            <p className="mt-6 text-sm text-ink-faint">{t("module.encoding.integerPart")}</p>
          )}
        </SpotlightCard>

        {/* D · Trivia */}
        <SpotlightCard className="p-6 md:col-span-2">
          <PanelTitle>{t("module.trivia.title")}</PanelTitle>
          <p className="mt-1 text-sm text-ink-faint">{t("module.trivia.subtitle")}</p>

          {deep.trivia.length > 0 ? (
            <ul className="mt-5 space-y-3">
              {deep.trivia.map((item) => (
                <li key={item.id} className="border-l border-hairline pl-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-hairline px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-ink-faint">
                      {t(TRIVIA_KIND_KEYS[item.kind] ?? "module.trivia.curiosity")}
                    </span>
                    <p className="text-sm font-medium text-ink">{item.title}</p>
                    {item.meta ? (
                      <span className="font-mono text-[10px] text-ink-faint">
                        {item.meta}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-dim">{item.body}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 text-sm text-ink-faint">{t("module.trivia.none")}</p>
          )}
        </SpotlightCard>

        {/* E · Collectible */}
        <SpotlightCard className="flex flex-col p-6">
          <PanelTitle>{t("module.card.title")}</PanelTitle>
          <p className="mt-1 text-sm text-ink-faint">{t("module.card.subtitle")}</p>

          <div className="holographic-border mt-5 flex-1 rounded-lg bg-obsidian-soft/80 p-5 text-center">
            <p className="numeric break-all font-mono text-lg text-ink">
              {toNativeDigits(core.compact, locale)}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-ink-faint">
              {core.magnitude.name}
            </p>
            <p className="mt-4 line-clamp-3 text-xs leading-relaxed text-ink-dim">
              {core.words.en.text}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCardOpen(true)}
            className="mt-5 w-full rounded-full bg-ink px-4 py-2 text-xs font-medium text-obsidian transition-transform hover:scale-[1.02]"
          >
            {t("module.card.action")}
          </button>
        </SpotlightCard>
      </div>

      <CollectibleModal
        open={cardOpen}
        onOpenChange={setCardOpen}
        model={model}
        locale={locale}
        t={t}
      />
    </>
  );
}
