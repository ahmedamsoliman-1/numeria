import Big from "./big";
import { log10Big } from "./log";
import type { Locale } from "@/lib/i18n/dictionary";

export interface Anchor {
  id: string;
  /** Exact reference value as an integer string. */
  value: string;
  log10: number;
  labels: Record<Locale, string>;
  descriptions: Record<Locale, string>;
  /** Approximate source context, kept short for the card. */
  source: string;
}

const RAW_ANCHORS: Array<Omit<Anchor, "log10">> = [
  {
    id: "heartbeats-day",
    value: "100000",
    labels: {
      en: "Heartbeats in a day",
      ar: "نبضات القلب في يوم",
      fr: "Battements de cœur par jour",
      hi: "एक दिन की धड़कनें",
    },
    descriptions: {
      en: "A resting human heart, roughly 70 beats a minute.",
      ar: "قلب إنسان في راحة، نحو 70 نبضة في الدقيقة.",
      fr: "Un cœur humain au repos, environ 70 battements par minute.",
      hi: "विश्राम में मानव हृदय, लगभग 70 धड़कन प्रति मिनट।",
    },
    source: "≈ 70 bpm × 24 h",
  },
  {
    id: "seconds-year",
    value: "31557600",
    labels: {
      en: "Seconds in a year",
      ar: "ثوانٍ في سنة",
      fr: "Secondes dans une année",
      hi: "एक वर्ष के सेकंड",
    },
    descriptions: {
      en: "A Julian year of 365.25 days.",
      ar: "سنة يوليوسية من 365.25 يومًا.",
      fr: "Une année julienne de 365,25 jours.",
      hi: "365.25 दिनों का जूलियन वर्ष।",
    },
    source: "365.25 × 86,400",
  },
  {
    id: "earth-population",
    value: "8100000000",
    labels: {
      en: "Earth's population",
      ar: "سكان الأرض",
      fr: "Population terrestre",
      hi: "पृथ्वी की जनसंख्या",
    },
    descriptions: {
      en: "A 2024 estimate for everyone alive.",
      ar: "تقدير 2024 لكل من يعيش الآن.",
      fr: "Une estimation 2024 de toute vie humaine.",
      hi: "2024 का अनुमान, सभी जीवित लोग।",
    },
    source: "≈ 8.1 billion (2024)",
  },
  {
    id: "stars-milky-way",
    value: "100000000000",
    labels: {
      en: "Stars in the Milky Way",
      ar: "نجوم درب التبانة",
      fr: "Étoiles de la Voie lactée",
      hi: "मिल्की वे के तारे",
    },
    descriptions: {
      en: "A conservative estimate for our galaxy.",
      ar: "تقدير متحفظ لمجرتنا.",
      fr: "Une estimation prudente de notre galaxie.",
      hi: "हमारी आकाशगंगा का रूढ़िवादी अनुमान।",
    },
    source: "≈ 100 billion",
  },
  {
    id: "human-cells",
    value: "37000000000000",
    labels: {
      en: "Cells in a human body",
      ar: "خلايا في جسم إنسان",
      fr: "Cellules d'un corps humain",
      hi: "मानव शरीर की कोशिकाएँ",
    },
    descriptions: {
      en: "The order of magnitude of cells in one adult.",
      ar: "رتبة حجم الخلايا في جسم بالغ واحد.",
      fr: "L'ordre de grandeur des cellules d'un adulte.",
      hi: "एक वयस्क के शरीर की कोशिकाओं का परिमाण।",
    },
    source: "≈ 37 trillion",
  },
  {
    id: "sand-grains",
    value: "7500000000000000000",
    labels: {
      en: "Grains of sand on Earth",
      ar: "حبيبات رمل على الأرض",
      fr: "Grains de sable sur Terre",
      hi: "पृथ्वी पर रेत के कण",
    },
    descriptions: {
      en: "A classic order-of-magnitude estimate for beaches and deserts.",
      ar: "تقدير كلاسيكي لرتبة الحجم في الشواطئ والصحاري.",
      fr: "Une estimation classique pour plages et déserts.",
      hi: "समुद्र-तटों और रेगिस्तानों का क्लासिक अनुमान।",
    },
    source: "≈ 7.5 × 10¹⁸",
  },
  {
    id: "stars-universe",
    value: "200000000000000000000000",
    labels: {
      en: "Stars in the observable universe",
      ar: "نجوم الكون المرئي",
      fr: "Étoiles de l'univers observable",
      hi: "प्रेक्षणीय ब्रह्मांड के तारे",
    },
    descriptions: {
      en: "An estimate for stars across all observable galaxies.",
      ar: "تقدير للنجوم في كل المجرات المرئية.",
      fr: "Une estimation pour toutes les galaxies observables.",
      hi: "सभी प्रेक्षणीय आकाशगंगाओं के तारों का अनुमान।",
    },
    source: "≈ 2 × 10²³",
  },
  {
    id: "atoms-universe",
    value:
      "100000000000000000000000000000000000000000000000000000000000000000000000000000000",
    labels: {
      en: "Atoms in the observable universe",
      ar: "ذرات الكون المرئي",
      fr: "Atomes de l'univers observable",
      hi: "प्रेक्षणीय ब्रह्मांड के परमाणु",
    },
    descriptions: {
      en: "The often-quoted baryon count of the observable universe.",
      ar: "العدد الشائع للباريونات في الكون المرئي.",
      fr: "Le nombre de baryons souvent cité de l'univers observable.",
      hi: "प्रेक्षणीय ब्रह्मांड का प्रसिद्ध बैरियन आकलन।",
    },
    source: "≈ 10⁸⁰",
  },
  {
    id: "googol",
    value:
      "10000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000",
    labels: {
      en: "A googol",
      ar: "غوغول",
      fr: "Un gogol",
      hi: "एक गूगोल",
    },
    descriptions: {
      en: "1 followed by 100 zeros — larger than any physical count we know.",
      ar: "واحد تليه مئة صفر — أكبر من أي عدد مادي نعرفه.",
      fr: "1 suivi de 100 zéros — plus grand que tout décompte physique connu.",
      hi: "1 के बाद 100 शून्य — किसी भी ज्ञात भौतिक गणना से बड़ा।",
    },
    source: "10¹⁰⁰",
  },
];

export const ANCHORS: Anchor[] = RAW_ANCHORS.map((anchor) => ({
  ...anchor,
  log10: log10Big(new Big(anchor.value)) ?? 0,
})).sort((a, b) => a.log10 - b.log10);

export const ANCHOR_MAP = new Map(ANCHORS.map((anchor) => [anchor.id, anchor]));

export function findNearestAnchors(
  log10: number | null,
  count = 2,
): Array<{ anchor: Anchor; distance: number }> {
  if (log10 === null || !Number.isFinite(log10)) {
    return ANCHORS.slice(0, count).map((anchor) => ({
      anchor,
      distance: Math.abs(anchor.log10),
    }));
  }

  return [...ANCHORS]
    .map((anchor) => ({ anchor, distance: Math.abs(anchor.log10 - log10) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, count);
}

export function ratioToAnchor(value: Big, anchor: Anchor): Big {
  return value.abs().div(anchor.value);
}
