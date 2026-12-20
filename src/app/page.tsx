import type { Metadata } from "next";
import NumeriaExperience from "@/components/numeria/NumeriaExperience";
import { analyzeNumberFull } from "@/lib/numbers/numberEngine";

const SPECIMEN = "2592846145";

export const metadata: Metadata = {
  title: "numbers, made human",
  description:
    "Type any number to see how it reads in English, Arabic, French and Hindi, where it sits on a logarithmic ladder from one to a googol, and what it means in physics, primes and memory.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  const initial = analyzeNumberFull(SPECIMEN, { locale: "en" });

  return <NumeriaExperience initial={initial} initialRaw={SPECIMEN} />;
}
