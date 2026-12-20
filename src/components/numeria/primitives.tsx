"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import {
  useCallback,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

/* ------------------------------------------------------------------ */
/* SpotlightCard                                                       */
/* ------------------------------------------------------------------ */

interface SpotlightCardProps {
  children: ReactNode;
  className?: string;
  /** Register a ref for scroll anchoring. */
  id?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * Glassmorphic card with a cursor-tracked radial spotlight.
 * Pure CSS variables keep the effect on the compositor.
 */
export function SpotlightCard({
  children,
  className = "",
  id,
  style,
  ariaLabel,
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((event: React.MouseEvent<HTMLDivElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    node.style.setProperty("--spot-x", `${x}%`);
    node.style.setProperty("--spot-y", `${y}%`);
  }, []);

  return (
    <div
      ref={ref}
      id={id}
      onMouseMove={handleMove}
      className={`spotlight-card glass relative overflow-hidden rounded-lg ${className}`}
      style={style}
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* MagneticButton                                                      */
/* ------------------------------------------------------------------ */

interface MagneticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  /** Pull strength, 0–1. Defaults to 0.35. */
  strength?: number;
}

/**
 * Button that leans toward the cursor, springs back on leave.
 * Respects prefers-reduced-motion by disabling the magnet.
 */
export function MagneticButton({
  children,
  className = "",
  strength = 0.35,
  ...rest
}: MagneticButtonProps) {
  const reduced = useReducedMotion();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 220, damping: 18, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 220, damping: 18, mass: 0.4 });
  const ref = useRef<HTMLButtonElement>(null);

  const handleMove = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      if (reduced) return;
      const node = ref.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      rawX.set(relX * rect.width * strength);
      rawY.set(relY * rect.height * strength);
    },
    [rawX, rawY, reduced, strength],
  );

  const handleLeave = useCallback(() => {
    rawX.set(0);
    rawY.set(0);
  }, [rawX, rawY]);

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x, y }}
      className={className}
      {...(rest as React.ComponentProps<typeof motion.button>)}
    >
      {children}
    </motion.button>
  );
}

/* ------------------------------------------------------------------ */
/* CopyButton                                                          */
/* ------------------------------------------------------------------ */

interface CopyButtonProps {
  /** Text placed on the clipboard. */
  value: string;
  copyLabel: string;
  copiedLabel: string;
  className?: string;
}

/** Clipboard button with an inline "copied" confirmation. */
export function CopyButton({
  value,
  copyLabel,
  copiedLabel,
  className = "",
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable (permissions / non-secure context): no-op.
    }
  }, [value]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs text-ink-dim transition-colors hover:bg-surface-strong hover:text-ink ${className}`}
      aria-label={copied ? copiedLabel : copyLabel}
    >
      <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
      <span>{copied ? copiedLabel : copyLabel}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Chip                                                                */
/* ------------------------------------------------------------------ */

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  active?: boolean;
}

/** Small interactive pill used for presets and filters. */
export function Chip({
  children,
  active = false,
  className = "",
  ...rest
}: ChipProps) {
  return (
    <button
      type="button"
      className={`rounded-full border px-3.5 py-1.5 text-xs transition-all duration-200 ${
        active
          ? "border-transparent bg-ink text-obsidian"
          : "border-hairline bg-surface text-ink-dim hover:border-ink-faint hover:text-ink"
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* SectionHeading                                                      */
/* ------------------------------------------------------------------ */

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  body: string;
}

/** Numbered section header with display-serif title. */
export function SectionHeading({
  index,
  label,
  title,
  body,
}: SectionHeadingProps) {
  return (
    <header className="mb-10 max-w-2xl">
      <p className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-ink-faint">
        <span className="numeric text-ink-dim">{index}</span>
        <span className="h-px w-8 bg-hairline" aria-hidden="true" />
        {label}
      </p>
      <h2 className="font-display text-4xl leading-tight text-ink md:text-5xl">
        {title}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-ink-dim">{body}</p>
    </header>
  );
}
