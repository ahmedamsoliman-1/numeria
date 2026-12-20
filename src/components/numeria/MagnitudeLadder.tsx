"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CoreAnalysis } from "@/lib/numbers/numberEngine";
import type { DictKey } from "@/lib/i18n/dictionary";
import { getLadderTicks, logToPosition, positionToExponent } from "@/lib/numbers/ladder";
import { findNearestAnchors, ANCHORS } from "@/lib/numbers/anchors";
import { formatRatio, toNativeDigits } from "@/lib/numbers/format";
import Big from "@/lib/numbers/big";

export interface MagnitudeLadderProps {
  core: CoreAnalysis | null;
  locale: "en" | "ar" | "fr" | "hi";
  t: (key: DictKey) => string;
  /** Called when the user releases the drag or presses an arrow key. */
  onExponentPick: (log10: number) => void;
  onAnchorPick: (log10: number) => void;
}

const BASE_WIDTH = 2400; // virtual ruler width in px at scale 1

/**
 * The logarithmic ladder: a draggable ruler from 10⁰ to 10¹⁰⁰ sliding
 * beneath a fixed laser needle, with nine anchor pins and live callouts.
 */
export default function MagnitudeLadder({
  core,
  locale,
  t,
  onExponentPick,
  onAnchorPick,
}: MagnitudeLadderProps) {
  const reduced = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);

  useEffect(() => {
    const measure = () => {
      if (viewportRef.current) setWidth(viewportRef.current.clientWidth);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  const ticks = useMemo(() => getLadderTicks(), []);
  const log10 = core?.log10 ?? null;
  const position = log10 === null ? 0 : logToPosition(log10); // 0..1

  // Strip offset; the needle stays fixed at the horizontal centre.
  const rawX = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 170, damping: 26, mass: 0.6 });

  // Centre the strip on the number whenever it changes.
  useEffect(() => {
    rawX.set(width / 2 - position * width);
  }, [position, rawX, width]);

  const handleDragEnd = useCallback(() => {
    const exponent = positionToExponent((width / 2 - rawX.get()) / width);
    onExponentPick(Math.max(0, Math.min(100, exponent)));
  }, [onExponentPick, rawX, width]);

  // Keyboard: arrows move the exponent by one decade.
  const handleKey = useCallback(
    (event: React.KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "ArrowUp") {
        event.preventDefault();
        onExponentPick(Math.min(100, (log10 ?? 0) + 1));
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
        event.preventDefault();
        onExponentPick(Math.max(0, (log10 ?? 0) - 1));
      }
    },
    [log10, onExponentPick],
  );

  const nearest = useMemo(
    () => (log10 === null ? [] : findNearestAnchors(log10, 2)),
    [log10],
  );
  const ratio = useMemo(() => {
    if (!core || nearest.length === 0) return null;
    const anchor = nearest[0].anchor;
    const value = new Big(core.normalized);
    try {
      return formatRatio(value.div(anchor.value));
    } catch {
      return null;
    }
  }, [core, nearest]);

  const seconds = useMemo(() => {
    if (!core || !core.isInteger || core.sign === "negative") return null;
    try {
      const value = new Big(core.normalized);
      if (value.lte(0)) return null;
      const years = value.div(new Big("31557600"));
      if (years.lt(1)) return null;
      const rounded = years.toFixed(0);
      return `${rounded.slice(0, 18)}${rounded.length > 18 ? "…" : ""}`;
    } catch {
      return null;
    }
  }, [core]);

  const scale = width / 1200;
  const stripWidth = BASE_WIDTH * scale;

  return (
    <div
      ref={viewportRef}
      className="glass panel-line relative overflow-hidden rounded-lg py-10"
      tabIndex={0}
      role="slider"
      aria-label={t("section.magnitude.title")}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={log10 === null ? 0 : Math.round(log10)}
      onKeyDown={handleKey}
    >
      {/* Draggable strip */}
      <motion.div
        dir="ltr"
        drag="x"
        dragMomentum={false}
        dragElastic={0.03}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="relative h-48 cursor-grab touch-none select-none active:cursor-grabbing"
      >
        <div
          className="absolute top-1/2 h-px -translate-y-1/2 bg-hairline"
          style={{ width: stripWidth }}
        />

        {/* Decade ticks */}
        {ticks.map((tick) => (
          <div
            key={tick.exponent}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: tick.exponent * 12 * scale }}
          >
            <div
              className={
                tick.exponent % 10 === 0
                  ? "h-6 w-px bg-ink-faint"
                  : tick.exponent % 5 === 0
                    ? "h-4 w-px bg-ink-faint/70"
                    : "h-2.5 w-px bg-ink-faint/40"
              }
            />
            {tick.exponent % 10 === 0 ? (
              <p className="numeric absolute left-1/2 top-7 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-ink-faint">
                {tick.label}
              </p>
            ) : null}
          </div>
        ))}

        {/* Anchor pins */}
        {ANCHORS.map((anchor) => (
          <button
            key={anchor.id}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAnchorPick(anchor.log10);
            }}
            className="group absolute top-1/2 -translate-x-1/2 -translate-y-[140%] p-1"
            style={{ left: anchor.log10 * 12 * scale }}
            aria-label={anchor.labels.en}
            title={anchor.labels[locale]}
          >
            <span className="block h-2.5 w-2.5 rotate-45 border border-ink-dim bg-obsidian transition-colors group-hover:bg-ink" />
          </button>
        ))}

        {/* Number marker on the strip */}
        {log10 !== null ? (
          <motion.div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
            style={{ left: position * width }}
            initial={false}
            animate={reduced ? undefined : { scale: [1, 1.5, 1] }}
            transition={{ duration: 0.5 }}
          >
            <div className="h-3 w-3 rounded-full bg-ink shadow-[0_0_14px_rgba(255,255,255,0.7)]" />
          </motion.div>
        ) : null}
      </motion.div>

      {/* Fixed laser needle at the viewport centre */}
      <div
        className="pointer-events-none absolute top-8 bottom-16 z-10"
        style={{ left: "50%" }}
        aria-hidden="true"
      >
        <div className="relative h-full w-px bg-gradient-to-b from-transparent via-ink to-transparent shadow-[0_0_12px_rgba(255,255,255,0.55)]" />
        <div className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-ink" />
      </div>

      {/* Readouts */}
      <div className="mt-12 flex flex-col items-center gap-2 px-6 text-center">
        {log10 !== null ? (
          <p className="numeric font-mono text-sm text-ink-dim">
            {t("magnitude.power")} 10^{toNativeDigits(log10.toFixed(1), locale)}
          </p>
        ) : (
          <p className="text-sm text-ink-faint">{t("magnitude.belowOne")}</p>
        )}
        {nearest.length > 0 && ratio ? (
          <p className="text-sm text-ink-dim">
            {t("magnitude.nearest")}: {nearest[0].anchor.labels[locale]} · {ratio}
          </p>
        ) : null}
        {seconds ? (
          <p className="numeric text-xs text-ink-faint">
            {t("magnitude.ifSeconds")}: {toNativeDigits(seconds, locale)}
          </p>
        ) : null}
        <p className="mt-1 text-xs text-ink-faint">{t("magnitude.drag")}</p>
      </div>
    </div>
  );
}
