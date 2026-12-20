import type { Metadata } from "next";
import { notFound } from "next/navigation";
import NumeriaExperience from "@/components/numeria/NumeriaExperience";
import {
  analyzeNumberCore,
  analyzeNumberFull,
} from "@/lib/numbers/numberEngine";
import { PRESETS } from "@/lib/numbers/discoveries";
import { parseNumberInput } from "@/lib/numbers/parse";

interface NumberPageProps {
  params: Promise<{ value: string }>;
}

export function generateStaticParams() {
  return [...PRESETS.map((preset) => ({ value: preset.value })), { value: "2592846145" }];
}

export async function generateMetadata({ params }: NumberPageProps): Promise<Metadata> {
  const { value } = await params;
  const decoded = decodeURIComponent(value);
  const core = analyzeNumberCore(decoded);

  if (!core) {
    return { title: "Number not found" };
  }

  const compact = core.compact;
  const description = `${core.formatted} — ${compact}. ${core.words.en.supported ? core.words.en.text.slice(0, 140) : "A number beyond the spoken dictionary."} Read it in four languages, find its place on the ladder from one to a googol, and dissect its physics, primes and cultural memory.`;

  return {
    title: core.formatted,
    description,
    alternates: { canonical: `/number/${core.normalized}` },
    openGraph: {
      title: `${core.formatted} — Numeria`,
      description,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${core.formatted} — Numeria`,
      description,
    },
  };
}

export default async function NumberPage({ params }: NumberPageProps) {
  const { value } = await params;
  const decoded = decodeURIComponent(value);
  const parsed = parseNumberInput(decoded);

  if (!parsed) {
    notFound();
  }

  const initial = analyzeNumberFull(parsed.toFixed(), { locale: "en" });

  if (!initial) {
    notFound();
  }

  return (
    <NumeriaExperience initial={initial} initialRaw={initial.core.normalized} />
  );
}
