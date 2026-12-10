import type { CivicActorKind } from "../content/civic-registry.ts";
import { serenaPortraitSvg } from "../content/moon-deer-cutscene.ts";
import type { DialogueMood } from "../dialogue.ts";

export type TownPortraitKind = CivicActorKind | "serena-mirror";

function faceExpressionSvg(mood: DialogueMood): string {
  switch (mood) {
    case "annoyed":
      return `<path d="M47 48 L56 52 M73 48 L64 52" stroke="#2d2022" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="53" cy="56" r="2.1" fill="#231c24"/><circle cx="67" cy="56" r="2.1" fill="#231c24"/>
        <path d="M55 66 Q60 62 65 66" fill="none" stroke="#8a5a48" stroke-width="1.7" stroke-linecap="round"/>`;
    case "smug":
      return `<path d="M47 49 Q52 46 56 49 M64 49 Q68 46 73 49" fill="none" stroke="#2d2022" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="53" cy="55" r="2.2" fill="#231c24"/><circle cx="67" cy="55" r="2.2" fill="#231c24"/>
        <path d="M54 63 Q61 68 68 62" fill="none" stroke="#8a5a48" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M84 30 L86 35 L91 37 L86 39 L84 44 L82 39 L77 37 L82 35 Z" fill="#ffe694" opacity="0.85"/>`;
    case "mocking":
      return `<path d="M47 50 L56 48 M64 47 L73 50" stroke="#2d2022" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="53" cy="55" rx="2.3" ry="1.8" fill="#231c24"/><circle cx="67" cy="55" r="2.3" fill="#231c24"/>
        <path d="M55 64 Q62 67 68 61" fill="none" stroke="#8a5a48" stroke-width="1.7" stroke-linecap="round"/>`;
    case "panicked":
      return `<path d="M47 47 Q52 43 56 47 M64 47 Q68 43 73 47" fill="none" stroke="#2d2022" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="53" cy="55" r="3.1" fill="#ffffff"/><circle cx="53" cy="55" r="1.6" fill="#231c24"/>
        <circle cx="67" cy="55" r="3.1" fill="#ffffff"/><circle cx="67" cy="55" r="1.6" fill="#231c24"/>
        <ellipse cx="60" cy="65" rx="3.4" ry="2.6" fill="#7c3e3c"/>
        <path d="M77 45 Q81 51 77 56 Q73 51 77 45 Z" fill="#8ad8ff" opacity="0.9"/>`;
    case "tsundere":
      return `<path d="M47 48 L56 50 M73 48 L64 50" stroke="#2d2022" stroke-width="1.6" stroke-linecap="round"/>
        <ellipse cx="49" cy="60" rx="3.5" ry="1.8" fill="#e87a7a" opacity="0.48"/>
        <ellipse cx="71" cy="60" rx="3.5" ry="1.8" fill="#e87a7a" opacity="0.48"/>
        <circle cx="54" cy="55" r="2.1" fill="#231c24"/><circle cx="68" cy="55" r="2.1" fill="#231c24"/>
        <path d="M56 64 Q60 66 64 64" fill="none" stroke="#8a5a48" stroke-width="1.6" stroke-linecap="round"/>`;
    case "neutral":
    default:
      return `<circle cx="53" cy="55" r="2.2" fill="#231c24"/>
        <circle cx="67" cy="55" r="2.2" fill="#231c24"/>
        <path d="M55 64 Q60 67 65 64" fill="none" stroke="#8a5a48" stroke-width="1.6" stroke-linecap="round"/>`;
  }
}

export function townNpcPortraitSvg(
  kind: TownPortraitKind,
  mood: DialogueMood = "neutral",
): string {
  if (kind === "serena-mirror") {
    return serenaPortraitSvg(mood);
  }

  const skin =
    kind === "blacksmith"
      ? "#d8a27c"
      : kind === "smuggler"
        ? "#c9b3c4"
        : "#efd0b8";

  const bgPalette: Record<CivicActorKind, [string, string]> = {
    "sivi-guard": ["#172c48", "#0d1a2e"],
    "sivi-archer": ["#18344c", "#0f2030"],
    "sivi-captain": ["#203356", "#111b32"],
    "sivi-mage": ["#1b254a", "#0d1229"],
    "sivi-scout": ["#1a352a", "#0e1f19"],
    blacksmith: ["#3a2117", "#1e100b"],
    bartender: ["#39241a", "#21140e"],
    smuggler: ["#20172b", "#100c16"],
    clerk: ["#242a3d", "#141824"],
    archon: ["#39182c", "#190a16"],
    villager: ["#3b2a22", "#221813"],
  };
  const [bgA, bgB] = bgPalette[kind];

  let headgear = "";
  let outfit = "";
  let prop = "";

  switch (kind) {
    case "sivi-guard":
      headgear = `<path d="M34 52 C34 26 86 26 86 52 L82 64 L72 52 L48 52 L38 64 Z" fill="#9fb2c7" stroke="#d8e4f0" stroke-width="1.6"/><path d="M57 20 L65 20 L62 34 L58 34 Z" fill="#3a74ba"/>`;
      outfit = `<path d="M22 118 Q28 84 60 84 Q92 84 98 118 Z" fill="#234d82"/><path d="M60 88 L68 100 L60 112 L52 100 Z" fill="#dde8f6"/>`;
      prop = `<path d="M96 18 L96 116 M96 18 L108 34 L96 42" stroke="#cedae8" stroke-width="3" fill="#a8b9cd"/>`;
      break;
    case "sivi-archer":
      headgear = `<path d="M32 48 Q60 22 90 46 Q74 52 32 48 Z" fill="#2b5f94"/><path d="M78 36 L94 22" stroke="#f0d98c" stroke-width="3" stroke-linecap="round"/>`;
      outfit = `<path d="M24 118 Q30 85 60 85 Q90 85 96 118 Z" fill="#2b557c"/><path d="M40 86 L74 118" stroke="#6c4529" stroke-width="6"/>`;
      prop = `<path d="M95 28 Q112 60 95 96" fill="none" stroke="#a6774c" stroke-width="3"/>`;
      break;
    case "sivi-captain":
      headgear = `<path d="M37 46 L42 26 L53 36 L60 20 L67 36 L78 26 L83 46 Z" fill="#e6c36d" stroke="#fff3c4" stroke-width="1.2"/>`;
      outfit = `<path d="M18 118 Q24 82 60 82 Q96 82 102 118 Z" fill="#1e4273" stroke="#d4af5e" stroke-width="2"/><circle cx="60" cy="94" r="5" fill="#f7e8bd"/>`;
      prop = `<path d="M22 30 L28 110" stroke="#e4ecf8" stroke-width="5" stroke-linecap="round"/><line x1="14" y1="88" x2="34" y2="86" stroke="#dfc16e" stroke-width="3"/>`;
      break;
    case "sivi-mage":
      headgear = `<path d="M26 52 L94 52 L64 16 Z" fill="#253b6e" stroke="#8ec8f6" stroke-width="1.4"/>`;
      outfit = `<path d="M24 118 Q30 84 60 84 Q90 84 96 118 Z" fill="#233763"/><path d="M46 84 L60 100 L74 84" fill="none" stroke="#8ed8ff" stroke-width="2"/>`;
      prop = `<circle cx="96" cy="48" r="10" fill="#6ae8ff" fill-opacity="0.32" stroke="#b6f3ff" stroke-width="1.6"/><circle cx="96" cy="48" r="4" fill="#e6fbff"/>`;
      break;
    case "sivi-scout":
      headgear = `<path d="M30 58 Q32 24 60 24 Q88 24 90 58 Q74 44 60 44 Q46 44 30 58 Z" fill="#325b47"/>`;
      outfit = `<path d="M22 118 Q30 84 60 84 Q90 84 98 118 Z" fill="#3a634c"/><path d="M38 88 L60 104 L82 88" fill="#64412a"/>`;
      prop = `<path d="M94 34 L106 24 M97 38 L109 28" stroke="#d9c6a0" stroke-width="2"/>`;
      break;
    case "blacksmith":
      headgear = `<path d="M36 46 Q46 28 60 28 Q74 28 84 46 Z" fill="#3c2820"/><path d="M40 68 Q60 92 80 68 Q70 78 60 78 Q50 78 40 68 Z" fill="#462e23"/>`;
      outfit = `<path d="M20 118 Q26 84 60 84 Q94 84 100 118 Z" fill="#5b3b2c"/><rect x="42" y="88" width="36" height="30" rx="4" fill="#3b261d"/>`;
      prop = `<circle cx="24" cy="96" r="14" fill="#ff7d32" fill-opacity="0.3"/><circle cx="24" cy="96" r="6" fill="#ffd978"/><rect x="88" y="64" width="20" height="12" rx="2" fill="#8894a2"/>`;
      break;
    case "bartender":
      headgear = `<path d="M38 44 Q60 26 82 44 Q72 38 60 38 Q48 38 38 44 Z" fill="#613c26"/>`;
      outfit = `<path d="M24 118 Q30 84 60 84 Q90 84 96 118 Z" fill="#6a432b"/><polygon points="50,84 70,84 60,114" fill="#efe2ca"/>`;
      prop = `<rect x="88" y="72" width="18" height="24" rx="3" fill="#d9a44b"/><ellipse cx="97" cy="72" rx="10" ry="4" fill="#fff6de"/>`;
      break;
    case "smuggler":
      headgear = `<path d="M26 76 Q26 20 60 20 Q94 20 94 76 L80 56 Q60 44 40 56 Z" fill="#2e233b" stroke="#76569a" stroke-width="1.2"/>`;
      outfit = `<path d="M22 118 Q28 84 60 84 Q92 84 98 118 Z" fill="#231c2e"/>`;
      prop = `<circle cx="94" cy="74" r="13" fill="#ffb84d" fill-opacity="0.28"/><rect x="88" y="66" width="12" height="16" rx="2" fill="#ffd884"/>`;
      break;
    case "clerk":
      headgear = `<rect x="34" y="42" width="52" height="6" rx="3" fill="#232836"/><rect x="42" y="18" width="36" height="26" rx="3" fill="#2e3547"/>`;
      outfit = `<path d="M24 118 Q30 84 60 84 Q90 84 96 118 Z" fill="#2d3a54"/><path d="M54 84 L60 102 L66 84 Z" fill="#e8e2d0"/>`;
      prop = `<circle cx="67" cy="56" r="5" fill="none" stroke="#e4c678" stroke-width="1.4"/><rect x="86" y="74" width="18" height="24" rx="2" fill="#efe3c4"/>`;
      break;
    case "archon":
      headgear = `<path d="M32 45 L88 45 L78 24 L60 28 L42 24 Z" fill="#4f1e36" stroke="#f0cd7e" stroke-width="1.6"/>`;
      outfit = `<path d="M18 118 Q26 82 60 82 Q94 82 102 118 Z" fill="#6b2342" stroke="#e8c370" stroke-width="1.8"/><path d="M40 84 Q60 104 80 84" fill="none" stroke="#ffdf8a" stroke-width="3"/>`;
      prop = `<rect x="88" y="70" width="18" height="26" rx="3" fill="#f3e6c8" stroke="#d8ad5c" stroke-width="1.2"/><circle cx="97" cy="83" r="4" fill="#c44242"/>`;
      break;
    case "villager":
    default:
      headgear = `<path d="M36 46 Q60 24 84 46 Z" fill="#b45a3a"/><ellipse cx="60" cy="46" rx="30" ry="5" fill="#d88f52"/>`;
      outfit = `<path d="M24 118 Q30 84 60 84 Q90 84 96 118 Z" fill="#824434"/><path d="M40 86 Q60 98 80 86" fill="none" stroke="#f0c888" stroke-width="4"/>`;
      prop = `<circle cx="26" cy="96" r="7" fill="#d46e3a"/><circle cx="35" cy="100" r="6" fill="#e6ba4c"/>`;
      break;
  }

  return `<svg class="civic-portrait-svg" viewBox="0 0 120 120" data-mood="${mood}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="bg-${kind}-${mood}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${bgA}"/>
        <stop offset="100%" stop-color="${bgB}"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="12" fill="url(#bg-${kind}-${mood})"/>
    <circle cx="60" cy="56" r="42" fill="rgba(255,224,176,0.06)"/>
    ${prop}
    ${outfit}
    <circle cx="60" cy="56" r="21" fill="${skin}"/>
    ${faceExpressionSvg(mood)}
    ${headgear}
  </svg>`;
}
