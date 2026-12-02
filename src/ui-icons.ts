import type { BoonId } from "./boons.ts";
import type { CreatureKind } from "./content/creatures.ts";

export function titleCrestSvg(): string {
  return `<svg class="title-crest" viewBox="0 0 180 78" aria-hidden="true">
  <defs>
    <linearGradient id="crest-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#f6ecc4" />
      <stop offset="55%" stop-color="#dfd09b" />
      <stop offset="100%" stop-color="#9ad7bf" />
    </linearGradient>
    <radialGradient id="crest-dew" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="#f8fff9" stop-opacity=".95" />
      <stop offset="45%" stop-color="#bcebd9" stop-opacity=".62" />
      <stop offset="100%" stop-color="#7bc9ae" stop-opacity=".08" />
    </radialGradient>
  </defs>
  <g fill="none" stroke="url(#crest-gold)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M16 58Q48 56 66 41" stroke-width="1.2" opacity=".72" />
    <path d="M164 58Q132 56 114 41" stroke-width="1.2" opacity=".72" />
    <path d="M36 56Q42 40 58 46Q48 56 36 56Z" fill="#a8dec726" stroke-width="1" />
    <path d="M144 56Q138 40 122 46Q132 56 144 56Z" fill="#a8dec726" stroke-width="1" />
    <path d="M62 62A28 28 0 0 1 118 62" stroke-width="1.1" opacity=".55" />
    <path d="M90 10L106 36L90 66L74 36Z" fill="url(#crest-dew)" stroke-width="1.35" />
    <path d="M90 10V66M74 36H106" stroke-width=".85" opacity=".78" />
    <path d="M90 22L97 36L90 50L83 36Z" stroke-width=".95" opacity=".9" />
  </g>
  <circle cx="90" cy="36" r="2.6" fill="#fffbe6" />
  <circle cx="56" cy="28" r="1.4" fill="#d9efd6" opacity=".8" />
  <circle cx="124" cy="28" r="1.4" fill="#d9efd6" opacity=".8" />
</svg>`;
}

const BOON_SIGIL_PATHS: Record<BoonId, string> = {
  "wind-feather":
    `<path d="M6 26C10 14 19 7 27 5C25 13 20 20 11 23" />` +
    `<path d="M6 26L21 11M14 18L19 19M11 21L15 23" />`,
  "mirror-riposte":
    `<path d="M16 4L25 10V18C25 23 20.5 26.8 16 28C11.5 26.8 7 23 7 18V10Z" />` +
    `<path d="M16 9V23M11 15H21" />`,
  "light-dance":
    `<path d="M16 4L18.8 13.2L28 16L18.8 18.8L16 28L13.2 18.8L4 16L13.2 13.2Z" />` +
    `<circle cx="16" cy="16" r="2.3" />`,
  "streak-frenzy":
    `<path d="M6 23L15 8L18 14L26 7" />` +
    `<path d="M8 26L18 16L21 21L27 14" />`,
  "dew-vitality":
    `<path d="M16 5C21 12 24 16.5 24 20.5A8 8 0 0 1 8 20.5C8 16.5 11 12 16 5Z" />` +
    `<path d="M16 14V23M11.5 18.5H20.5" />`,
  "heavy-cleave":
    `<path d="M8 25L24 7" />` +
    `<path d="M19 6L26 6L26 13" />` +
    `<path d="M7 18L14 25M10 11C15 10 21 14 22 20" />`,
  "vine-siphon":
    `<path d="M8 25C9 16 14 11 23 8" />` +
    `<path d="M12 19C9 14 11 9 16 8C17 13 15 17 12 19Z" />` +
    `<path d="M17 14C20 11 25 12 26 16C22 18 19 17 17 14Z" />`,
  "prism-echo":
    `<polygon points="16,5 26,23 6,23" />` +
    `<path d="M16 5L16 23M11 14L21 14" />`,
  "flash-step":
    `<path d="M5 17H21M13 11L25 17L13 23" />` + `<path d="M7 12H13M7 22H12" />`,
  "bullet-reflect":
    `<path d="M10 6L22 16L10 26" />` + `<path d="M22 16H7M15 9V23" />`,
  "spore-chain":
    `<circle cx="16" cy="16" r="4.2" />` +
    `<path d="M16 5V10M16 22V27M5 16H10M22 16H27M8.5 8.5L12 12M20 20L23.5 23.5M23.5 8.5L20 12M12 20L8.5 23.5" />`,
  "aerial-grace":
    `<path d="M6 22C11 18 14 12 16 6C18 12 21 18 26 22" />` +
    `<path d="M10 25L16 13L22 25" />`,
};

const CREATURE_SIGIL_PATHS: Record<CreatureKind, string> = {
  moss: `<ellipse cx="16" cy="18" rx="8" ry="6" /><path d="M12 12C12 8 15 6 16 6C17 6 20 8 20 12" />`,
  moth: `<path d="M16 12C11 6 5 9 6 16C8 20 13 19 16 15C19 19 24 20 26 16C27 9 21 6 16 12Z" /><path d="M16 9V24" />`,
  spitter: `<path d="M11 24C11 15 13 10 16 6C19 10 21 15 21 24Z" /><path d="M16 14H27M23 11L27 14L23 17" />`,
  crusher: `<rect x="7" y="10" width="18" height="14" rx="4" /><path d="M5 24H27M11 10V7M21 10V7" />`,
  stalker: `<path d="M8 23L17 7L24 14L11 25Z" /><path d="M6 17L12 11M20 22L26 16" />`,
  spore: `<circle cx="16" cy="16" r="7" /><path d="M16 5V8M16 24V27M5 16H8M24 16H27M8.5 8.5L10.8 10.8M21.2 21.2L23.5 23.5" />`,
};

export function boonIconSvg(id: BoonId): string {
  const paths = BOON_SIGIL_PATHS[id] ?? BOON_SIGIL_PATHS["light-dance"];
  return `<svg class="boon-sigil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-opacity=".35" stroke-width="1" /><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
}

export function creatureIconSvg(kind: CreatureKind): string {
  const paths = CREATURE_SIGIL_PATHS[kind] ?? CREATURE_SIGIL_PATHS.moss;
  return `<svg class="boon-sigil" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13.5" fill="currentColor" fill-opacity=".08" stroke="currentColor" stroke-opacity=".32" stroke-width="1" /><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`;
}

export function musicBarsMarkup(): string {
  return `<span class="eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`;
}
