/** Fixed facts about the gallery, taken from the design. */
export const SITE = {
  name: "Atelier Pénc 1.9",
  short: "Pénc 1.9",
  phoneDisplay: "+221 77 550 57 25",
  phoneTel: "+221775505725",
  whatsapp: "https://wa.me/221775505725",
  instagramHandle: "@lebergerdeliledengor",
  instagramUrl: "https://www.instagram.com/lebergerdeliledengor/",
  address: ["2ème Plage, Île de Ngor", "Dakar, Sénégal"],
  timeZone: "Africa/Dakar",
} as const;

/** Visits */
export const VISIT = {
  /** Days shown in the booking calendar, starting tomorrow. */
  daysShown: 14,
  /** Weekdays shown as "closed" (0 = Sunday … 5 = Friday). */
  closedWeekdays: [5],
  /** Largest group a single request can be for. */
  maxGroup: 12,
} as const;

/** Contributions */
export const GIVE = {
  presets: [2000, 5000, 10000, 25000],
  defaultAmount: 5000,
  min: 1000,
  max: 5_000_000,
  /** Fixed CFA franc peg: 1 EUR = 655.957 XOF. */
  eurPeg: 655.957,
} as const;

export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    "http://localhost:3000"
  ).replace(/\/$/, "");
}
