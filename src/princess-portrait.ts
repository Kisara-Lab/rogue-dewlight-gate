import { getLocale } from "./i18n/engine.ts";
import { localizeText } from "./i18n/localized-content.ts";
/** Graceful storybook-anime bust-up SVG portrait for Morning-Star Princess Elenoa (Palette A). */
export function princessPortraitSvg(opts?: { locked?: boolean }): string {
  const locked = !!opts?.locked;
  const uid = locked ? "pr-lock" : "pr-live";
  return `<svg class="princess-portrait-svg ${locked ? "is-locked" : ""}" viewBox="0 0 260 320" aria-hidden="true">
  <defs>
    <radialGradient id="${uid}-bg" cx="50%" cy="38%" r="60%">
      <stop offset="0%" stop-color="#f7b2de" stop-opacity="${locked ? ".14" : ".34"}" />
      <stop offset="48%" stop-color="#5d389a" stop-opacity="${locked ? ".14" : ".30"}" />
      <stop offset="100%" stop-color="#110724" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="${uid}-hair" x1="25%" y1="0%" x2="75%" y2="100%">
      <stop offset="0%" stop-color="#fbfaff" />
      <stop offset="30%" stop-color="#d2cff9" />
      <stop offset="68%" stop-color="#8577cf" />
      <stop offset="100%" stop-color="#302163" />
    </linearGradient>
    <linearGradient id="${uid}-hair-shadow" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#4e3d8f" />
      <stop offset="100%" stop-color="#22144b" />
    </linearGradient>
    <linearGradient id="${uid}-skin" x1="30%" y1="0%" x2="70%" y2="100%">
      <stop offset="0%" stop-color="#fff8f3" />
      <stop offset="68%" stop-color="#fce7de" />
      <stop offset="100%" stop-color="#eec9be" />
    </linearGradient>
    <linearGradient id="${uid}-gown" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#603b9a" />
      <stop offset="65%" stop-color="#351b64" />
      <stop offset="100%" stop-color="#180a34" />
    </linearGradient>
    <linearGradient id="${uid}-gold" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff8d6" />
      <stop offset="50%" stop-color="#efc562" />
      <stop offset="100%" stop-color="#ac781f" />
    </linearGradient>
    <linearGradient id="${uid}-eye" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#2c0f58" />
      <stop offset="46%" stop-color="#8c4ed8" />
      <stop offset="84%" stop-color="#f6be68" />
      <stop offset="100%" stop-color="#fff0b8" />
    </linearGradient>
    <linearGradient id="${uid}-wing" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#fff6fb" stop-opacity=".76" />
      <stop offset="58%" stop-color="#f0a2d6" stop-opacity=".38" />
      <stop offset="100%" stop-color="#875cd4" stop-opacity=".06" />
    </linearGradient>
    <radialGradient id="${uid}-blush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f596b8" stop-opacity=".42" />
      <stop offset="100%" stop-color="#f596b8" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect x="4" y="4" width="252" height="312" rx="14" fill="#120825" />
  <rect x="10" y="10" width="240" height="300" rx="10" fill="url(#${uid}-bg)" stroke="#f6df9d24" stroke-width="1" />

  <!-- Subtle moonlit filigree rings & starlight dust -->
  <circle cx="130" cy="134" r="94" fill="none" stroke="#f6df9d2e" stroke-dasharray="6 5" />
  <circle cx="130" cy="134" r="72" fill="none" stroke="#f4a8dc33" stroke-width="1" />
  <g opacity=".7" fill="#fff6d4">
    <circle cx="44" cy="44" r="1.4" />
    <circle cx="216" cy="52" r="1.5" />
    <circle cx="32" cy="236" r="1.3" />
    <circle cx="228" cy="226" r="1.5" />
  </g>

  <!-- Soft translucent rounded seraphic wing plumes behind shoulders -->
  <g stroke="#fff2c866" stroke-width=".85">
    <path d="M98 206 C64 166, 36 128, 28 96 C54 114, 78 148, 94 184 Z" fill="url(#${uid}-wing)" />
    <path d="M96 216 C56 188, 28 158, 22 132 C50 144, 78 172, 92 200 Z" fill="url(#${uid}-wing)" />
    <path d="M96 226 C62 214, 38 196, 32 174 C58 182, 80 198, 94 214 Z" fill="url(#${uid}-wing)" />
    <path d="M162 206 C196 166, 224 128, 232 96 C206 114, 182 148, 166 184 Z" fill="url(#${uid}-wing)" />
    <path d="M164 216 C204 188, 232 158, 238 132 C210 144, 182 172, 168 200 Z" fill="url(#${uid}-wing)" />
    <path d="M164 226 C198 214, 222 196, 228 174 C202 182, 180 198, 166 214 Z" fill="url(#${uid}-wing)" />
  </g>

  <!-- Floating Dual-Slot Elemental Medallions placed cleanly in upper corners clear of ears -->
  <g opacity="${locked ? ".28" : ".88"}">
    <circle cx="42" cy="64" r="9.5" fill="#ff8c5224" stroke="#ff9e66" stroke-width="1.2" />
    <circle cx="42" cy="64" r="3.8" fill="#ffc296" />
    <circle cx="218" cy="64" r="9.5" fill="#80e8ff24" stroke="#80e8ff" stroke-width="1.2" />
    <circle cx="218" cy="64" r="3.8" fill="#d2f7ff" />
  </g>

  <g opacity="${locked ? ".25" : "1"}">
    <!-- Wavy cascading back hair shadow behind head & neck -->
    <path d="M84 94 C66 128, 56 188, 62 288 C86 296, 102 288, 108 268 L152 268 C158 288, 174 296, 198 288 C204 188, 194 128, 176 94 C162 56, 98 56, 84 94 Z" fill="url(#${uid}-hair-shadow)" stroke="#1b0e36" stroke-width="1.2" />

    <!-- Delicate slender neck + clavicle neck shadow + off-shoulder velvet/ivory gown -->
    <path d="M56 308 C64 252, 82 222, 108 214 L152 214 C178 222, 196 252, 204 308 Z" fill="url(#${uid}-gown)" stroke="#1a0c34" stroke-width="1.2" />
    <path d="M119 164 L119 208 Q130 222 141 208 L141 164 Z" fill="url(#${uid}-skin)" />
    <path d="M119 164 Q130 182 141 164 L141 178 Q130 186 119 178 Z" fill="#dcafa6" opacity=".45" />
    <!-- Porcelain collarbone scoop & ivory pearl collar -->
    <path d="M90 228 Q130 246 170 228 L164 308 L96 308 Z" fill="#faf5fc" stroke="#241446" stroke-width="1.05" />
    <path d="M100 224 Q130 212 160 224 L150 308 L110 308 Z" fill="url(#${uid}-gown)" stroke="url(#${uid}-gold)" stroke-width="1.3" />
    <!-- Delicate clavicle necklace & rose-amethyst chest brooch -->
    <path d="M116 208 Q130 222 144 208" fill="none" stroke="url(#${uid}-gold)" stroke-width="1.1" />
    <polygon points="130,224 136,233 130,242 124,233" fill="#f7a0d4" stroke="#fff6d4" stroke-width=".95" />
    <circle cx="128" cy="230" r="1.3" fill="#ffffff" />

    <!-- Slender curved elven ears + pearl drop earrings -->
    <path d="M92 126 Q66 106 49 100 Q65 123 90 135 Z" fill="url(#${uid}-skin)" stroke="#5c426e" stroke-width="1.05" />
    <path d="M168 126 Q194 106 211 100 Q195 123 170 135 Z" fill="url(#${uid}-skin)" stroke="#5c426e" stroke-width="1.05" />
    <circle cx="88" cy="141" r="2" fill="url(#${uid}-gold)" />
    <polygon points="88,145 91,151 88,157 85,151" fill="#ffd9ef" stroke="#b6408c" stroke-width=".7" />
    <circle cx="172" cy="141" r="2" fill="url(#${uid}-gold)" />
    <polygon points="172,145 175,151 172,157 169,151" fill="#ffd9ef" stroke="#b6408c" stroke-width=".7" />

    <!-- Tapered gentle fairy-tale chin & soft porcelain face -->
    <path d="M94 106 C94 82, 166 82, 166 106 C167 132, 158 158, 130 171 C102 158, 93 132, 94 106 Z" fill="url(#${uid}-skin)" stroke="#75527f" stroke-width="1.05" />
    <ellipse cx="107" cy="140" rx="10" ry="5.5" fill="url(#${uid}-blush)" />
    <ellipse cx="153" cy="140" rx="10" ry="5.5" fill="url(#${uid}-blush)" />

    <!-- Expressive Amethyst-Gold Jewel Eyes -->
    ${[-1, 1]
      .map((sx) => {
        const ex = 130 + sx * 16.5;
        return `<g>
          <path d="M${ex - sx * 9} 113 Q${ex} 108 ${ex + sx * 8.5} 113" fill="none" stroke="#6456a4" stroke-width="1.2" stroke-linecap="round" />
          <ellipse cx="${ex}" cy="124" rx="7.6" ry="6.2" fill="#ffffff" />
          <ellipse cx="${ex}" cy="124.5" rx="5.2" ry="5.6" fill="url(#${uid}-eye)" />
          <circle cx="${ex}" cy="124.2" r="2.4" fill="#1d0938" />
          <circle cx="${ex - 1.9}" cy="121.6" r="1.65" fill="#ffffff" />
          <circle cx="${ex + 1.9}" cy="126.2" r=".9" fill="#fff6d4" />
          <path d="M${ex - 9.2} 122.2 Q${ex} 115 ${ex + 9.2} 122.2" fill="none" stroke="#1b0834" stroke-width="2.2" stroke-linecap="round" />
          <path d="M${ex - 5.5} 129.8 Q${ex} 131.4 ${ex + 5.5} 129.8" fill="none" stroke="#85659c" stroke-width=".75" />
        </g>`;
      })
      .join("")}

    <!-- Subtle nose highlight & calm faint smile -->
    <path d="M129.5 137 Q131 141 128.5 143.5" fill="none" stroke="#d0948e" stroke-width="1" stroke-linecap="round" />
    <path d="M124 153 Q130 156 136 153" fill="none" stroke="#ce7189" stroke-width="1.35" stroke-linecap="round" />

    <!-- Soft feathered multi-strand bangs + cascading curved cheek-framing locks -->
    <path d="M84 108 C88 68, 172 68, 176 108 C164 90, 146 88, 134 106 C130 96, 128 96, 124 106 C112 88, 96 90, 84 108 Z" fill="url(#${uid}-hair)" stroke="#2c1b54" stroke-width="1.05" />
    <path d="M84 105 C76 146, 70 198, 80 264 C90 250, 96 204, 94 148 Z" fill="url(#${uid}-hair)" stroke="#2c1b54" stroke-width="1.05" />
    <path d="M176 105 C184 146, 190 198, 180 264 C170 250, 164 204, 166 148 Z" fill="url(#${uid}-hair)" stroke="#2c1b54" stroke-width="1.05" />
    <!-- Glossy silver hair shimmer -->
    <path d="M98 81 Q130 68 162 81" fill="none" stroke="#ffffff" stroke-width="1.5" opacity=".82" />

    <!-- Delicate Filigree Crescent Morning-Star Tiara nested smoothly on crown -->
    <path d="M92 80 Q130 92 168 80 Q130 96 92 80 Z" fill="url(#${uid}-gold)" stroke="#241446" stroke-width=".95" />
    <path d="M106 82 Q95 62 83 52 Q100 58 114 81 Z" fill="url(#${uid}-gold)" stroke="#241446" stroke-width=".85" />
    <path d="M154 82 Q165 62 177 52 Q160 58 146 81 Z" fill="url(#${uid}-gold)" stroke="#241446" stroke-width=".85" />
    <path d="M130 40 Q136 58 134 83 L126 83 Q124 58 130 40 Z" fill="url(#${uid}-gold)" stroke="#241446" stroke-width=".85" />
    <polygon points="130,57 135.5,66.5 130,76 124.5,66.5" fill="#ffe6f4" stroke="#962a6e" stroke-width=".85" />
    <circle cx="128.2" cy="63.5" r="1.3" fill="#ffffff" />
  </g>
  ${locked ? `<text x="130" y="294" text-anchor="middle" fill="#dabcf2" font-size="11" letter-spacing="3">${localizeText("UNRECORDED SOVEREIGN", getLocale())}</text>` : ""}
</svg>`;
}
