import type { Metadata, Viewport } from "next";
import {
  IBM_Plex_Sans_Arabic,
  Instrument_Serif,
  Inter,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
} from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic"],
  variable: "--font-plex-arabic",
  display: "swap",
  preload: false,
});

const notoDevanagari = Noto_Sans_Devanagari({
  weight: ["400", "500", "600", "700"],
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://numeria.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Numeria — The Ultimate Number Engine",
    template: "%s — Numeria",
  },
  description:
    "Numbers, made human. Explore any number in four languages, hear it spoken, place it on a logarithmic scale, and uncover its mathematical, physical and cultural anatomy.",
  applicationName: "Numeria",
  keywords: [
    "number to words",
    "number engine",
    "big numbers",
    "number in Arabic",
    "number in French",
    "number in Hindi",
    "prime factorization",
    "logarithmic scale",
    "number facts",
    "magnitude",
  ],
  authors: [{ name: "Numeria" }],
  creator: "Numeria",
  openGraph: {
    type: "website",
    siteName: "Numeria",
    title: "Numeria — The Ultimate Number Engine",
    description:
      "Understand any number: words in EN / AR / FR / HI, pronunciation, logarithmic scale, relativistic equivalents and mathematical DNA.",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "Numeria — The Ultimate Number Engine",
    description:
      "Numbers, made human. Explore any number across language, scale, physics and mathematics.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#06070A",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} ${plexArabic.variable} ${notoDevanagari.variable} h-full`}
      suppressHydrationWarning
    >
      <body className="min-h-full bg-[#06070A] font-sans text-[#ECE9E2] antialiased">
        {children}
      </body>
    </html>
  );
}
