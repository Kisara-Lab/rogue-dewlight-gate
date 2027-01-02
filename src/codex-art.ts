import { getLocale } from "./i18n/engine.ts";
import { localizeText } from "./i18n/localized-content.ts";
import type { BoonId } from "./boons.ts";
import type { CodexEntry } from "./codex-data.ts";
import { normalizeCodexArtKey } from "./codex/rules.ts";
import { princessPortraitSvg } from "./princess-portrait.ts";
import { boonIconSvg, creatureIconSvg, musicBarsMarkup } from "./ui-icons.ts";

export function codexCrestSvg(): string {
  return `<svg class="codex-crest-svg" viewBox="0 0 40 40" aria-hidden="true">
  <circle cx="20" cy="20" r="18" fill="#17443d" stroke="#dfd09b" stroke-width="1.2" />
  <path d="M12 11C16 10 19 12 20 14C21 12 24 10 28 11V28C24 27 21 28 20 30C19 28 16 27 12 28Z" fill="#a8dec726" stroke="#e9e0b5" stroke-width="1.3" stroke-linejoin="round" />
  <path d="M20 14V30" stroke="#e9e0b5" stroke-width="1.1" />
  <circle cx="20" cy="9" r="1.8" fill="#fff4c4" />
</svg>`;
}

function bossSpecimenGraphic(
  artKey: string,
  accent: string,
  unlocked: boolean,
): string {
  const opacity = unlocked ? ".92" : ".32";
  if (artKey === "twin") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <path d="M84 96L98 34L108 62L92 104Z" fill="${accent}22" />
      <path d="M136 96L122 34L112 62L128 104Z" fill="${accent}22" />
      <circle cx="110" cy="70" r="26" stroke-dasharray="4 4" opacity=".65" />
    </g>`;
  }
  if (artKey === "mirror") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <polygon points="110,24 148,74 110,124 72,74" fill="${accent}1e" />
      <polygon points="110,40 134,74 110,108 86,74" />
      <path d="M62 74H158M110 24V124" stroke-width="1.1" opacity=".65" />
    </g>`;
  }
  if (artKey === "final") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <path d="M72 98L84 42L100 66L110 26L120 66L136 42L148 98Z" fill="${accent}26" />
      <circle cx="110" cy="74" r="38" stroke-dasharray="6 4" opacity=".6" />
      <circle cx="110" cy="74" r="14" fill="#ffe2aa33" />
    </g>`;
  }
  if (artKey === "elf-princess") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <path d="M74 88L96 34L110 60L124 34L146 88Z" fill="#7044a836" />
      <path d="M58 64Q84 46 98 76M162 64Q136 46 122 76" stroke="#f7b2e0" stroke-width="2" />
      <line x1="110" y1="22" x2="110" y2="122" stroke="#fff6d6" stroke-width="2.2" />
      <circle cx="70" cy="48" r="10" stroke="#ff8c52" fill="#ff8c5233" />
      <circle cx="150" cy="48" r="10" stroke="#80e8ff" fill="#80e8ff33" />
      <polygon points="110,22 117,34 110,46 103,34" fill="#ffe596" stroke="#fff9de" />
    </g>`;
  }
  if (artKey === "morga") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <line x1="86" y1="12" x2="96" y2="48" stroke="#ff8c5c" stroke-width="2" stroke-dasharray="5 3" />
      <line x1="134" y1="12" x2="124" y2="48" stroke="#ff8c5c" stroke-width="2" stroke-dasharray="5 3" />
      <path d="M84 48L72 28L96 42L124 42L148 28L136 48Z" fill="#2e1226" />
      <rect x="86" y="48" width="48" height="48" rx="9" fill="#240f1e" stroke="${accent}" stroke-width="2.2" />
      <circle cx="110" cy="72" r="11" fill="#ff5a4244" stroke="#ff9472" />
      <circle cx="110" cy="72" r="4" fill="#ffe5b8" />
      <line x1="138" y1="68" x2="164" y2="46" stroke="#ffd2b8" stroke-width="2.2" />
      <rect x="156" y="32" width="22" height="16" rx="3" fill="#2b1224" stroke="#ff8a66" stroke-width="1.8" />
    </g>`;
  }
  if (artKey === "west-assassin") {
    return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
      <path d="M88 112L104 42L124 46L138 112Z" fill="#0d0a14" stroke="${accent}" stroke-width="1.8" />
      <ellipse cx="112" cy="36" rx="11" ry="14" fill="#dde2ec" stroke="${accent}" stroke-width="1.6" />
      <rect x="106" y="34" width="12" height="3.2" rx="1" fill="#ff2e58" />
      <path d="M48 92L172 44" stroke="#ff3b60" stroke-width="3.2" stroke-linecap="round" />
      <path d="M56 102L164 58M62 72L146 38" stroke="#ffe49e" stroke-width="1.2" stroke-dasharray="5 4" />
    </g>`;
  }
  return `<g stroke="${accent}" fill="none" stroke-width="1.8" opacity="${opacity}">
    <path d="M82 96C82 60 95 36 110 30C125 36 138 60 138 96Z" fill="${accent}22" />
    <path d="M76 58L94 42L110 54L126 42L144 58" />
    <circle cx="110" cy="74" r="11" fill="${accent}38" />
  </g>`;
}

function creatureSpecimenGraphic(entry: CodexEntry): string {
  const locked = !entry.unlocked;
  const accent = entry.accent;
  const stroke = locked ? "#7da697" : accent;
  const fill = locked ? "#1a423d55" : `${accent}24`;

  let body = "";
  switch (normalizeCodexArtKey(entry.artKey)) {
    case "spitter":
      body = `<path d="M88 110C88 70 98 46 110 34C122 46 132 70 132 110Z" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <path d="M112 72H172M158 63L174 72L158 81" stroke="${stroke}" stroke-width="2" stroke-linecap="round" />
        <circle cx="110" cy="72" r="7" fill="${stroke}" opacity=".85" />`;
      break;
    case "crusher":
      body = `<rect x="74" y="46" width="72" height="58" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="2.2" />
        <path d="M52 108H168M88 46V32M132 46V32" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" />
        <path d="M62 116Q80 100 94 116M126 116Q140 100 158 116" stroke="${stroke}" stroke-width="1.7" fill="none" />`;
      break;
    case "stalker":
      body = `<path d="M74 106L112 36L144 64L96 114Z" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <path d="M52 86L86 58M136 92L170 62" stroke="${stroke}" stroke-width="1.8" stroke-dasharray="4 4" />
        <circle cx="112" cy="64" r="5" fill="${stroke}" />`;
      break;
    case "spore":
      body = `<circle cx="110" cy="74" r="30" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <circle cx="110" cy="74" r="44" fill="none" stroke="${stroke}" stroke-width="1.2" stroke-dasharray="5 5" />
        <path d="M110 26V40M110 108V122M62 74H76M144 74H158" stroke="${stroke}" stroke-width="1.8" />`;
      break;
    case "moth":
      body = `<path d="M110 66C84 30 50 48 56 82C66 102 96 96 110 78C124 96 154 102 164 82C170 48 136 30 110 66Z" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <path d="M110 42V108" stroke="${stroke}" stroke-width="2" />`;
      break;
    default:
      body = `<ellipse cx="110" cy="86" rx="38" ry="26" fill="${fill}" stroke="${stroke}" stroke-width="2" />
        <path d="M94 62C96 42 106 34 110 34C114 34 124 42 126 62" fill="${fill}" stroke="${stroke}" stroke-width="1.8" />
        <circle cx="98" cy="84" r="3" fill="${stroke}" /><circle cx="122" cy="84" r="3" fill="${stroke}" />`;
      break;
  }
  return `${body}${locked ? `<text x="110" y="136" text-anchor="middle" fill="#a8c9bc" font-size="11" letter-spacing="3">${localizeText("UNRECORDED", getLocale())}</text>` : ""}`;
}

function chronicleSpecimenGraphic(artKey: string, accent: string): string {
  switch (artKey) {
    case "gate":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9">
        <path d="M62 118V64Q62 28 110 28Q158 28 158 64V118" fill="${accent}16" />
        <path d="M84 118V68Q84 46 110 46Q136 46 136 68V118M110 28V118" stroke-width="1.3" opacity=".8" />
        <circle cx="110" cy="68" r="10" fill="#fff4c438" stroke="#fff4c4" />
      </g>`;
    case "gardener":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <path d="M110 26L142 74L110 122L78 74Z" fill="${accent}1a" />
        <path d="M64 74H156M110 26V122" stroke-width="1.2" opacity=".65" />
        <circle cx="110" cy="74" r="16" stroke-dasharray="4 3" />
        <circle cx="110" cy="74" r="5" fill="#fff6d4" />
      </g>`;
    case "traveler":
      return `<g stroke="${accent}" fill="none" stroke-width="2">
        <line x1="70" y1="114" x2="150" y2="34" stroke="#fff6d4" stroke-width="2.6" stroke-linecap="round" />
        <path d="M84 86L104 106M66 60Q110 38 152 84" stroke="${accent}" />
        <circle cx="150" cy="34" r="6" fill="${accent}44" />
      </g>`;
    case "gardens":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <path d="M48 112H96V92H134V72H172" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M48 118H172" opacity=".5" />
        <circle cx="72" cy="96" r="5" fill="${accent}55" />
        <circle cx="115" cy="76" r="5" fill="${accent}55" />
        <circle cx="154" cy="54" r="8" fill="#fff4c444" stroke="#fff4c4" />
      </g>`;
    case "ecology":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <path d="M110 118V42" />
        <path d="M110 92Q76 86 72 60Q98 62 110 82" fill="${accent}22" />
        <path d="M110 76Q144 70 148 44Q122 46 110 66" fill="${accent}22" />
        <circle cx="110" cy="34" r="7" fill="#fff4c444" />
      </g>`;
    case "wardens":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <path d="M64 98L80 46L100 70L110 32L120 70L140 46L156 98Z" fill="${accent}20" />
        <circle cx="80" cy="40" r="3.5" fill="${accent}" />
        <circle cx="110" cy="24" r="4.5" fill="#fff4c4" />
        <circle cx="140" cy="40" r="3.5" fill="${accent}" />
      </g>`;
    case "elven":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <polygon points="110,24 146,88 74,88" fill="${accent}16" />
        <polygon points="110,124 146,60 74,60" fill="${accent}16" />
        <circle cx="110" cy="74" r="14" stroke="#fff4c4" />
      </g>`;
    case "elven-sky-gate":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M90 54V36Q110 18 130 36V54" fill="${accent}22" stroke="#f4dca0" />
        <path d="M68 54H152L134 68H86Z" fill="#28466088" stroke="#d9eff9" />
        <line x1="84" y1="54" x2="84" y2="122" stroke="#d9eff9" stroke-width="2.2" />
        <line x1="136" y1="54" x2="136" y2="122" stroke="#d9eff9" stroke-width="2.2" />
        <circle cx="110" cy="96" r="16" stroke="#f4dca0" stroke-width="1.9" />
        <circle cx="110" cy="96" r="8" stroke="${accent}" />
        <line x1="86" y1="84" x2="100" y2="91" stroke="#7cf0c8" />
        <line x1="134" y1="84" x2="120" y2="91" stroke="#7cf0c8" />
        <line x1="72" y1="122" x2="148" y2="122" stroke="#f4dca0" />
      </g>`;
    case "princess":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <path d="M60 72Q86 44 104 76M160 72Q134 44 116 76" stroke="#f7b2e0" stroke-width="2" />
        <line x1="110" y1="24" x2="110" y2="122" stroke="#fff6d6" stroke-width="2.2" />
        <circle cx="72" cy="52" r="11" stroke="#ff8c52" fill="#ff8c5222" />
        <circle cx="148" cy="52" r="11" stroke="#80e8ff" fill="#80e8ff22" />
        <polygon points="110,22 118,36 110,50 102,36" fill="#ffe59666" stroke="#fff9de" />
      </g>`;
    case "rift":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9">
        <path d="M110 22L100 62L122 82L108 124" stroke="#fff4ff" stroke-width="2.2" />
        <path d="M64 46L92 74L64 102M156 46L128 74L156 102" opacity=".82" />
        <circle cx="110" cy="74" r="34" stroke-dasharray="5 4" opacity=".55" />
      </g>`;
    case "demon-scouts":
      return `<g stroke="${accent}" fill="none" stroke-width="2" stroke-linecap="round">
        <ellipse cx="110" cy="74" rx="44" ry="26" fill="${accent}16" stroke-dasharray="5 4" />
        <line x1="70" y1="114" x2="146" y2="34" stroke="#c084fc" stroke-width="2.8" />
        <path d="M148 112Q114 78 72 36" stroke="#ff5a7a" stroke-width="2.8" />
        <circle cx="110" cy="74" r="10" fill="#1b122b" stroke="#f5d0fe" stroke-width="1.8" />
        <circle cx="110" cy="74" r="3.5" fill="#ff5a7a" />
      </g>`;
    case "witch-codex":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M52 104Q80 94 110 106Q140 94 168 104V46Q140 36 110 48Q80 36 52 46Z" fill="${accent}16" />
        <line x1="110" y1="48" x2="110" y2="106" stroke="#ffd280" stroke-width="1.5" />
        <circle cx="80" cy="74" r="11" stroke="#ff8c42" fill="#ff8c4222" />
        <polygon points="140,62 150,82 130,82" stroke="#c084fc" fill="#c084fc24" />
        <polygon points="140,86 150,66 130,66" stroke="#ff4d7a" opacity=".85" />
        <circle cx="110" cy="30" r="5" fill="#ffd280" />
      </g>`;
    case "frost-automatons":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="110" cy="74" r="36" fill="${accent}16" />
        <circle cx="110" cy="74" r="24" stroke="#ffffff" stroke-dasharray="4 3" opacity=".78" />
        <path d="M110 38V110M74 74H146M85 49L135 99M135 49L85 99" opacity=".6" />
        <polygon points="110,56 122,74 110,92 98,74" fill="#d8faff44" stroke="#ffffff" />
      </g>`;
    case "windchime-canopy":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <path d="M54 96Q110 42 166 96" stroke="#ffe89c" stroke-width="2" opacity=".78" />
        <circle cx="110" cy="52" r="26" fill="${accent}18" stroke-dasharray="5 3" />
        <polygon points="78,74 68,100 88,100" fill="#e8be6638" stroke="#ffe89c" />
        <polygon points="142,66 132,92 152,92" fill="#8ef7cd38" stroke="#ffffff" />
        <path d="M110 66V116M98 96L110 82L122 96" stroke="#9efad4" stroke-width="2.1" />
      </g>`;
    case "prism-optics":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <line x1="48" y1="96" x2="104" y2="48" stroke="#ff7aa8" stroke-width="2.2" />
        <line x1="104" y1="48" x2="156" y2="88" stroke="#ffffff" stroke-width="2.4" />
        <line x1="156" y1="88" x2="68" y2="54" stroke="${accent}" stroke-width="2.4" />
        <polygon points="104,32 118,48 104,64 90,48" fill="#9ef2ff33" stroke="#9ef2ff" />
        <polygon points="156,72 170,88 156,104 142,88" fill="#ffe48a38" stroke="#ffffff" />
      </g>`;
    case "prisms":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <polygon points="110,26 144,98 76,98" fill="${accent}22" />
        <line x1="42" y1="74" x2="88" y2="74" stroke="#fff6d4" stroke-width="2" />
        <line x1="132" y1="74" x2="178" y2="54" stroke="#9ef5b9" stroke-width="1.8" />
        <line x1="132" y1="74" x2="178" y2="74" stroke="#ffe7b8" stroke-width="1.8" />
        <line x1="132" y1="74" x2="178" y2="94" stroke="#bce6ff" stroke-width="1.8" />
      </g>`;
    case "winds":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round">
        <path d="M48 64Q92 40 132 58Q152 66 164 52" />
        <path d="M56 84Q104 64 146 82Q162 88 172 76" opacity=".85" />
        <path d="M68 104Q108 92 142 104" opacity=".65" />
        <circle cx="110" cy="40" r="5" fill="#fff4c455" />
      </g>`;
    case "sivi-mountain":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M36 116L78 46L106 86L136 36L184 116Z" fill="${accent}16" stroke="#d9eff9" />
        <path d="M90 116V84Q110 66 130 84V116" fill="#163b3888" stroke="#f4dca0" stroke-width="2" />
        <path d="M98 30L106 38L114 26L122 38L130 30" stroke="${accent}" stroke-width="1.8" />
        <circle cx="110" cy="96" r="4" fill="#fff4c4" />
      </g>`;
    case "dragon-realm":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="110" cy="70" r="38" stroke="#f4dca0" stroke-dasharray="5 4" opacity=".82" />
        <ellipse cx="110" cy="74" rx="18" ry="26" fill="#ff7b4228" stroke="#ffb88c" stroke-width="2" />
        <path d="M46 76Q72 44 92 64M174 76Q148 44 128 64" stroke="${accent}" stroke-width="2.1" />
        <path d="M66 114Q110 104 154 114" stroke="#a6e8d4" stroke-width="1.6" />
        <circle cx="110" cy="68" r="5" fill="#ffe89c" />
      </g>`;
    case "sivi-heroes":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M46 116Q98 92 146 86Q166 84 182 68" stroke="#f4dca0" stroke-width="2.1" />
        <path d="M128 74L154 34L178 72" stroke="#b9d8ea" opacity=".75" />
        <line x1="74" y1="30" x2="74" y2="108" stroke="#fff4d6" stroke-width="2" />
        <path d="M74 32L116 44L74 58Z" fill="${accent}33" stroke="${accent}" />
        <circle cx="112" cy="88" r="9" fill="#9c426055" stroke="#ff9cb8" />
      </g>`;
    case "moon-deer":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="110" cy="70" r="40" stroke="${accent}55" stroke-dasharray="5 4" />
        <path d="M110 22A12 12 0 1 0 121 38A9 9 0 1 1 110 22Z" fill="#eef9ff" stroke="#fff5ca" stroke-width="1.1" />
        <path d="M98 54Q86 42 82 26M89 41L76 38M122 54Q134 42 138 26M131 41L144 38" stroke="#dff5ff" stroke-width="2.1" />
        <path d="M96 62Q110 52 124 62L118 86Q110 92 102 86Z" fill="#234b74aa" stroke="#dff5ff" />
        <ellipse cx="152" cy="82" rx="11" ry="15" fill="#183658" stroke="#f2fbff" stroke-width="1.6" />
        <path d="M152 75A6 6 0 1 0 157 85A4.5 4.5 0 1 1 152 75Z" fill="#fff5c8" stroke="none" />
        <rect x="147" y="95" width="10" height="8" rx="2" fill="#0d2238" stroke="#ffd88c" stroke-width="1.2" />
      </g>`;
    case "morning-mist-town":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M36 116H184" stroke="#857874" stroke-width="2" />
        <rect x="50" y="72" width="54" height="44" fill="#3a2b25" stroke="#d8b88c" />
        <polygon points="44,74 77,50 110,74" fill="#7c3e32" stroke="#f2cf94" />
        <rect x="118" y="42" width="38" height="74" fill="#283448" stroke="#b6d2ec" />
        <polygon points="112,42 137,20 162,42" fill="#2c4b74" stroke="#e4eef8" />
        <circle cx="137" cy="64" r="10" fill="#f7ead0" stroke="#d4ad5a" />
        <circle cx="48" cy="52" r="7" fill="#d84e2e66" stroke="#f08c54" />
        <circle cx="170" cy="62" r="8" fill="#cf522e66" stroke="#f09a5e" />
      </g>`;
    case "sivi-star-signet":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="110" cy="74" r="40" fill="#1b345c44" stroke="#9ac8f4" stroke-width="2" />
        <circle cx="110" cy="74" r="28" stroke="#ffe49e" stroke-dasharray="4 3" />
        <polygon points="110,38 119,65 146,74 119,83 110,110 101,83 74,74 101,65" fill="#d8ebff33" stroke="#fff4c4" stroke-width="2" />
        <circle cx="110" cy="74" r="5.5" fill="#fff6d2" />
      </g>`;
    case "sivi-vanguard-duel":
      return `<g stroke="${accent}" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="110" cy="74" r="38" fill="#1d2f4e44" stroke="#7fb8f0" stroke-dasharray="5 3" />
        <line x1="78" y1="106" x2="142" y2="40" stroke="#e4f2ff" stroke-width="2.6" />
        <line x1="142" y1="106" x2="78" y2="40" stroke="#ffe29a" stroke-width="2.4" />
        <polygon points="110,24 116,38 110,46 104,38" fill="#ffd27d" stroke="#fff4d0" stroke-width="1.2" />
      </g>`;
    case "abyssal-forge":
      return `<g stroke="${accent}" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <line x1="76" y1="22" x2="76" y2="62" stroke="#b98cf4" stroke-dasharray="4 3" />
        <line x1="144" y1="22" x2="144" y2="62" stroke="#b98cf4" stroke-dasharray="4 3" />
        <polygon points="110,24 126,50 110,76 94,50" fill="#220e34" stroke="#f092ff" />
        <circle cx="110" cy="50" r="5" fill="#ff704d" stroke="#ffd8a8" />
        <path d="M64 84H156L142 104H78Z" fill="#2b1224" stroke="${accent}" stroke-width="2" />
        <rect x="92" y="104" width="36" height="16" rx="2" fill="#1e0c1b" stroke="#ff7a54" />
        <circle cx="110" cy="94" r="7" fill="#ff6b4a44" stroke="#ffb078" />
      </g>`;
    default:
      return `<g stroke="${accent}" fill="none" stroke-width="1.8">
        <circle cx="110" cy="74" r="38" fill="${accent}14" />
        <circle cx="110" cy="74" r="26" stroke-dasharray="4 4" opacity=".75" />
        <path d="M110 36V74L134 90" stroke="#fff4c4" stroke-width="2" stroke-linecap="round" />
        <circle cx="110" cy="74" r="4.5" fill="#fff4c4" />
      </g>`;
  }
}

export function codexSpecimenSvg(entry: CodexEntry): string {
  const accent = entry.accent;
  const artKey = normalizeCodexArtKey(entry.artKey);
  const frame = `<defs>
    <radialGradient id="spec-glow" cx="50%" cy="46%" r="54%">
      <stop offset="0%" stop-color="${accent}" stop-opacity=".28" />
      <stop offset="68%" stop-color="${accent}" stop-opacity=".06" />
      <stop offset="100%" stop-color="#0d2624" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect x="6" y="6" width="208" height="136" rx="10" fill="#0d2624" stroke="${accent}44" stroke-width="1.2" />
  <rect x="12" y="12" width="196" height="124" rx="7" fill="url(#spec-glow)" stroke="#e7dfa826" stroke-width=".9" />
  <path d="M18 28Q24 18 36 18M202 28Q196 18 184 18M18 120Q24 130 36 130M202 120Q196 130 184 130" fill="none" stroke="#e7dfa855" stroke-width="1" />`;

  if (entry.kind === "boon") {
    return `<div class="codex-specimen-wrap">
      <svg class="codex-specimen-svg" viewBox="0 0 220 148" aria-hidden="true">${frame}
        <circle cx="110" cy="74" r="46" fill="none" stroke="${accent}55" stroke-dasharray="4 4" />
      </svg>
      <div class="codex-specimen-badge" style="color:${accent}">${boonIconSvg(artKey as BoonId)}</div>
    </div>`;
  }

  if (entry.kind === "synergy") {
    return `<div class="codex-specimen-wrap">
      <svg class="codex-specimen-svg" viewBox="0 0 220 148" aria-hidden="true">${frame}
        <circle cx="88" cy="74" r="34" fill="${accent}16" stroke="${accent}" stroke-width="1.6" />
        <circle cx="132" cy="74" r="34" fill="${accent}16" stroke="${accent}" stroke-width="1.6" />
        <path d="M110 46L121 74L110 102L99 74Z" fill="#fff4c444" stroke="#fff4c4" stroke-width="1.3" />
      </svg>
    </div>`;
  }

  if (entry.kind === "bgm") {
    return `<div class="codex-specimen-wrap">
      <svg class="codex-specimen-svg" viewBox="0 0 220 148" aria-hidden="true">${frame}
        <g class="codex-disc ${entry.owned ? "playing" : ""}" style="transform-origin:110px 74px">
          <circle cx="110" cy="74" r="44" fill="#133431" stroke="${accent}" stroke-width="1.8" />
          <circle cx="110" cy="74" r="32" fill="none" stroke="${accent}55" stroke-width="1" />
          <circle cx="110" cy="74" r="22" fill="none" stroke="${accent}44" stroke-dasharray="5 3" />
          <circle cx="110" cy="74" r="9" fill="${accent}" />
        </g>
      </svg>
      ${entry.owned ? `<div class="codex-disc-eq">${musicBarsMarkup()}</div>` : ""}
    </div>`;
  }

  if (entry.kind === "boss" && artKey === "elf-princess") {
    return `<div class="codex-specimen-wrap">${princessPortraitSvg({ locked: !entry.unlocked })}</div>`;
  }

  let body = "";
  if (entry.kind === "creature") {
    body = creatureSpecimenGraphic(entry);
  } else if (entry.kind === "boss") {
    body = bossSpecimenGraphic(artKey, accent, entry.unlocked);
  } else if (entry.kind === "elite") {
    if (artKey === "elf-shield") {
      body = `<path d="M110 26L148 42V82Q148 112 110 124Q72 112 72 82V42Z" fill="${accent}22" stroke="${accent}" stroke-width="2.2" />
        <path d="M110 38V110M86 64H134" stroke="#f3d67a" stroke-width="1.6" />
        <circle cx="110" cy="64" r="7" fill="#fff4c4" />`;
    } else if (artKey === "elf-archer") {
      body = `<path d="M132 30Q78 74 132 118" fill="none" stroke="${accent}" stroke-width="2.6" />
        <line x1="132" y1="30" x2="132" y2="118" stroke="#f3d67a" stroke-width="1.2" />
        <line x1="68" y1="74" x2="152" y2="74" stroke="#fff6d4" stroke-width="2" />
        <polygon points="158,74 146,68 146,80" fill="#f3d67a" />`;
    } else if (artKey === "elf-chanter") {
      body = `<circle cx="110" cy="74" r="36" fill="${accent}1a" stroke="${accent}" stroke-width="1.8" stroke-dasharray="6 4" />
        <line x1="110" y1="34" x2="110" y2="122" stroke="#d8efe2" stroke-width="2.2" />
        <polygon points="110,22 122,40 110,56 98,40" fill="${accent}55" stroke="#fff8d6" stroke-width="1.5" />`;
    } else if (artKey === "elf-blade") {
      body = `<line x1="72" y1="112" x2="148" y2="36" stroke="#fff6d4" stroke-width="3" stroke-linecap="round" />
        <path d="M90 94L104 108M98 84Q126 56 146 38" fill="none" stroke="${accent}" stroke-width="2.2" />
        <circle cx="76" cy="54" r="7" fill="#ff7b4288" stroke="#ff7b42" />
        <circle cx="146" cy="96" r="7" fill="#78dcff88" stroke="#78dcff" />
        <circle cx="110" cy="34" r="6" fill="#f3d67a99" stroke="#fff4c4" />`;
    } else if (artKey === "rift-sword") {
      body = `<line x1="74" y1="114" x2="148" y2="34" stroke="#e9d5ff" stroke-width="3.2" stroke-linecap="round" />
        <line x1="82" y1="92" x2="104" y2="112" stroke="${accent}" stroke-width="2.6" stroke-linecap="round" />
        <path d="M124 38A34 34 0 0 1 156 88" fill="none" stroke="${accent}" stroke-width="2.2" stroke-dasharray="4 3" />
        <circle cx="93" cy="102" r="4.5" fill="${accent}" stroke="#fff" stroke-width="1" />`;
    } else if (artKey === "rift-saber") {
      body = `<path d="M68 106Q118 86 154 36" fill="none" stroke="#ffe4ea" stroke-width="3" stroke-linecap="round" />
        <path d="M64 114Q126 98 164 46" fill="none" stroke="${accent}" stroke-width="1.8" opacity=".8" />
        <path d="M84 96L94 112" stroke="#c084fc" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="148" cy="48" r="5" fill="${accent}" />`;
    } else if (artKey === "rift-witch") {
      body = `<polygon points="110,22 136,54 84,54" fill="#1f1235" stroke="${accent}" stroke-width="2" />
        <ellipse cx="110" cy="54" rx="34" ry="7" fill="${accent}26" stroke="#ffd280" stroke-width="1.6" />
        <polygon points="74,78 86,62 98,78 98,98 86,112 74,98" fill="${accent}24" stroke="#f5d0fe" stroke-width="1.8" />
        <line x1="142" y1="36" x2="128" y2="120" stroke="#ffd280" stroke-width="2.4" stroke-linecap="round" />
        <circle cx="143" cy="34" r="7" fill="#ff8c4266" stroke="#ff8c42" stroke-width="1.5" />
        <circle cx="96" cy="30" r="3.5" fill="#ff8c42" />
        <circle cx="110" cy="20" r="3.5" fill="#c084fc" />
        <circle cx="124" cy="30" r="3.5" fill="#ff4d7a" />`;
    } else if (artKey === "frost-warden") {
      body = `<polygon points="110,24 128,48 122,102 98,102 92,48" fill="${accent}20" stroke="#e8fbff" stroke-width="2" />
        <line x1="66" y1="118" x2="152" y2="30" stroke="#d8f9ff" stroke-width="2.8" stroke-linecap="round" />
        <polygon points="154,26 164,46 138,54 134,34" fill="${accent}55" stroke="#ffffff" stroke-width="1.6" />
        <polygon points="74,78 86,62 96,78 92,118 78,118" fill="#4cc9f036" stroke="${accent}" stroke-width="1.6" />`;
    } else if (artKey === "chime-sylph") {
      body = `<path d="M110 36Q72 44 66 78Q90 70 110 82Q130 70 154 78Q148 44 110 36Z" fill="${accent}24" stroke="${accent}" stroke-width="1.9" />
        <line x1="68" y1="114" x2="150" y2="34" stroke="#ffe89c" stroke-width="2.4" stroke-linecap="round" />
        <polygon points="152,26 160,44 140,42" fill="#9efad466" stroke="#ffffff" stroke-width="1.4" />
        <polygon points="74,76 64,100 84,100" fill="#e8be6638" stroke="#ffe89c" stroke-width="1.6" />
        <circle cx="74" cy="105" r="3" fill="#b8ffe6" />`;
    } else if (artKey === "prism-weaver") {
      body = `<circle cx="110" cy="74" r="34" fill="none" stroke="${accent}88" stroke-dasharray="5 3" stroke-width="1.4" />
        <polygon points="110,24 126,56 110,88 94,56" fill="#9ef2ff33" stroke="#ffffff" stroke-width="1.8" />
        <polygon points="72,88 86,70 100,88 86,106" fill="${accent}36" stroke="${accent}" stroke-width="1.6" />
        <polygon points="148,88 162,70 176,88 162,106" fill="#9ef2ff2a" stroke="#9ef2ff" stroke-width="1.6" />
        <line x1="86" y1="88" x2="162" y2="88" stroke="#ffffff" stroke-width="2" />`;
    } else if (artKey === "abyss-halberdier") {
      body = `<line x1="68" y1="118" x2="152" y2="30" stroke="#e2c8ff" stroke-width="2.8" stroke-linecap="round" />
        <polygon points="154,24 166,44 140,54 134,34" fill="${accent}44" stroke="#ffb8e6" stroke-width="1.6" />
        <polygon points="94,52 110,36 126,52 120,104 100,104" fill="#1e102b" stroke="${accent}" stroke-width="1.9" />
        <circle cx="110" cy="68" r="5" fill="#ff78ba" />`;
    } else if (artKey === "abyss-imp") {
      body = `<path d="M110 68L68 38L78 78L110 76L142 78L152 38Z" fill="#230e2c" stroke="${accent}" stroke-width="2" />
        <polygon points="110,48 122,74 110,104 98,74" fill="${accent}38" stroke="#ffb8d2" stroke-width="1.6" />
        <circle cx="102" cy="62" r="2.8" fill="#ff9472" />
        <circle cx="118" cy="62" r="2.8" fill="#ff9472" />`;
    } else if (artKey === "abyss-arbalest") {
      body = `<path d="M84 42Q144 74 84 106" fill="none" stroke="${accent}" stroke-width="2.8" />
        <line x1="84" y1="42" x2="84" y2="106" stroke="#d8a8ff" stroke-width="1.4" />
        <line x1="68" y1="74" x2="156" y2="74" stroke="#ffd2ee" stroke-width="2.4" />
        <polygon points="164,74 148,66 148,82" fill="#ff70a8" />`;
    } else if (artKey === "abyss-brute") {
      body = `<rect x="82" y="42" width="56" height="62" rx="10" fill="#210e24" stroke="${accent}" stroke-width="2.2" />
        <path d="M138 66Q160 54 166 78" fill="none" stroke="#a480c4" stroke-width="2" stroke-dasharray="4 3" />
        <circle cx="166" cy="88" r="14" fill="#2b1230" stroke="#ff7a5c" stroke-width="2" />
        <circle cx="110" cy="70" r="7" fill="#ff6b4a88" stroke="#ffd2b8" />`;
    } else if (artKey === "abyss-forgemaster") {
      body = `<polygon points="110,24 128,60 110,96 92,60" fill="#1a0b26" stroke="${accent}" stroke-width="2.1" />
        <polygon points="154,48 168,68 154,88 140,68" fill="#140820" stroke="#ff82d6" stroke-width="1.8" />
        <circle cx="154" cy="68" r="4" fill="#ffe6f7" />
        <line x1="72" y1="36" x2="72" y2="118" stroke="#d8b4fe" stroke-width="2.2" stroke-linecap="round" />
        <polygon points="72,24 80,36 72,48 64,36" fill="${accent}66" stroke="#ffd8f5" />`;
    } else if (artKey === "west-assassin") {
      body = `<path d="M88 112L104 42L124 46L138 112Z" fill="#0d0a14" stroke="${accent}" stroke-width="1.8" />
        <ellipse cx="112" cy="36" rx="11" ry="14" fill="#dde2ec" stroke="${accent}" stroke-width="1.6" />
        <rect x="106" y="34" width="12" height="3.2" rx="1" fill="#ff2e58" />
        <path d="M48 92L172 44" stroke="#ff3b60" stroke-width="3.2" stroke-linecap="round" />
        <path d="M56 102L164 58M62 72L146 38" stroke="#ffe49e" stroke-width="1.2" stroke-dasharray="5 4" />`;
    } else {
      body = `<circle cx="110" cy="74" r="38" fill="${accent}1c" stroke="${accent}" stroke-width="2" />
        <polygon points="110,28 124,62 158,74 124,86 110,120 96,86 62,74 96,62" fill="${accent}26" stroke="${accent}" stroke-width="1.4" />`;
    }
  } else if (entry.kind === "skill") {
    body = `<path d="M54 98Q110 26 166 76" fill="none" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" />
      <path d="M68 106Q114 48 158 88" fill="none" stroke="#fff6d4" stroke-width="1.4" stroke-dasharray="4 4" />
      <circle cx="110" cy="64" r="10" fill="${accent}33" stroke="${accent}" stroke-width="1.5" />`;
  } else if (entry.kind === "monument") {
    body = `<path d="M90 116V48L110 28L130 48V116Z" fill="${accent}22" stroke="${accent}" stroke-width="2" />
      <circle cx="110" cy="64" r="9" fill="#fff4c4aa" />
      <path d="M74 116H146" stroke="${accent}" stroke-width="2" />`;
  } else if (
    entry.kind === "chronicle" ||
    artKey === "elven-sky-gate" ||
    artKey === "morning-mist-town" ||
    artKey === "sivi-star-signet" ||
    artKey === "sivi-vanguard-duel"
  ) {
    body = chronicleSpecimenGraphic(artKey, accent);
  } else {
    body = `<path d="M58 114V66Q58 32 110 32Q162 32 162 66V114" fill="${accent}14" stroke="${accent}" stroke-width="2" />
      <path d="M44 114H176M82 114V76Q82 54 110 54Q138 54 138 76V114" fill="none" stroke="${accent}88" stroke-width="1.3" />
      <circle cx="110" cy="78" r="6" fill="#fff4c4" />`;
  }

  return `<div class="codex-specimen-wrap">
    <svg class="codex-specimen-svg" viewBox="0 0 220 148" aria-hidden="true">${frame}${body}</svg>
    ${
      entry.kind === "creature" && entry.unlocked
        ? `<div class="codex-specimen-corner">${creatureIconSvg(artKey as never)}</div>`
        : ""
    }
  </div>`;
}
