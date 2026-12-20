import Link from "next/link";
import { DICTIONARIES } from "@/lib/i18n/dictionary";

export default function NotFound() {
  const t = DICTIONARIES.en;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-obsidian px-6 text-center text-ink">
      <p className="numeric font-mono text-xs uppercase tracking-[0.3em] text-ink-faint">
        404
      </p>
      <h1 className="max-w-lg font-display text-4xl leading-tight md:text-5xl">
        {t["notfound.title"]}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-ink-dim">
        {t["notfound.body"]}
      </p>
      <Link
        href="/"
        className="rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-obsidian transition-transform hover:scale-[1.03]"
      >
        {t["notfound.cta"]}
      </Link>
    </main>
  );
}
