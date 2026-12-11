import { getLocale, t, term } from "./engine.ts";
import { GLOSSARY, type GlossaryId } from "./glossary.ts";
import type { Locale, TranslationParams } from "./types.ts";

const ROOM_TERM_IDS: readonly GlossaryId[] = [
  "room-porch",
  "room-brook",
  "room-bridge",
  "room-greenhouse",
  "room-canopy",
  "room-sanctuary",
];

const REGION_TERM_IDS: readonly GlossaryId[] = [
  "dewlight-courtyard",
  "glass-terrace",
  "vine-canopy",
];

const BOON_EN_META: Record<string, { tag: string; summary: string }> = {
  "wind-feather": {
    tag: "Mobility",
    summary: "Faster movement, longer air jump, and smoother gliding.",
  },
  "mirror-riposte": {
    tag: "Parry",
    summary: "Successful parries grant stronger Riposte empowerment and bonus Light Energy.",
  },
  "light-dance": {
    tag: "Blade Art",
    summary: "Blade Arts cost less Light Energy and chain with sharper tempo.",
  },
  "streak-frenzy": {
    tag: "Streak",
    summary: "High kill streaks break enemy armor and extend combo momentum.",
  },
  "dew-vitality": {
    tag: "Vitality",
    summary: "+1 Max Heart immediately and gentler healing recovery.",
  },
  "heavy-cleave": {
    tag: "Heavy",
    summary: "Finisher slashes and rising cleaves deal bonus damage with a shockwave.",
  },
  "vine-siphon": {
    tag: "Bind",
    summary: "Lower Vine Bind cost; striking bound foes restores Light Energy.",
  },
  "prism-echo": {
    tag: "Echo",
    summary: "Shattering shields or landing heavy arts emits a resonant light pulse.",
  },
  "flash-step": {
    tag: "Dash",
    summary: "Shorter Dash cooldown with brief post-dash swiftness.",
  },
  "bullet-reflect": {
    tag: "Deflect",
    summary: "Reflected projectiles travel faster and deal bonus impact damage.",
  },
  "spore-chain": {
    tag: "Detonate",
    summary: "Defeating foes triggers a petal burst that damages nearby enemies.",
  },
  "aerial-grace": {
    tag: "Aerial",
    summary: "Midair attacks and skills deal bonus damage with lighter hangtime.",
  },
};

const SYNERGY_EN_SUMMARY: Record<string, string> = {
  "mirror-volley": "Parried projectiles split into resonant counter-volleys.",
  "sky-dancer": "Unlocks Triple Jump and empowers every aerial blade art.",
  "petal-storm": "Kill streaks ignite cascading blossom shockwaves.",
  "root-quake": "Vine Bind triggers ground-rending shockwaves on impact.",
  "eternal-dew": "Healing and binding periodically refresh a protective Dew Shield.",
  "blink-waltz": "Dashing through strikes weaves rapid blink-step follow-ups.",
};

const CREATURE_EN_META: Record<string, { role: string; weakness: string }> = {
  moss: {
    role: "Patrol",
    weakness: "Heavy 3rd slash or Vine Bind interrupts its lunge cleanly.",
  },
  moth: {
    role: "Aerial",
    weakness: "Rising Tendril (E) or Dewbloom Whirl (R) clips its flight.",
  },
  spitter: {
    role: "Ranged",
    weakness: "Parry (RMB) sends its thorn needles straight back.",
  },
  crusher: {
    role: "Heavy",
    weakness: "Jump over its ground shockwave and punish recovery with heavy hits.",
  },
  stalker: {
    role: "Assassin",
    weakness: "Parry its blink-slash to stagger it wide open.",
  },
  spore: {
    role: "Volatile",
    weakness: "Dash out of the blast ring or knock it into nearby foes.",
  },
};

const ELITE_EN_META: Record<string, { summary: string; weakness: string }> = {
  thorn: {
    summary: "Front bramble carapace blocks light frontal swings.",
    weakness: "Break with 3rd heavy cleave, aerial arts, or Vine Bind.",
  },
  gale: {
    summary: "Wind-blessed pursuer with rapid flank lunges.",
    weakness: "Parry its rush to halt momentum.",
  },
  warden: {
    summary: "Projects protective Light shields onto nearby allies.",
    weakness: "Focus the Warden first or strip shields with Vine Bind.",
  },
  venom: {
    summary: "Leaves corrosive dew pools across the floor.",
    weakness: "Purify pools with Vine Bind (T) or fight from ledges.",
  },
  mirage: {
    summary: "Splits into fragile illusory clones when damaged.",
    weakness: "Sweep illusions with wide arts or track the real caster.",
  },
  thunder: {
    summary: "Chains lightning blink-slashes in rapid succession.",
    weakness: "Time consecutive parries on the flash glint.",
  },
  lotus: {
    summary: "Acrobatic marksman firing crimson snipe arrows and mines.",
    weakness: "Parry arrows back and clear lotus mines with heavy slashes.",
  },
  knight: {
    summary: "Armored greatsword duelist with snare chains and cleaves.",
    weakness: "Parry cleaves for double damage; Vine Bind breaks stance.",
  },
  "elf-shield": {
    summary: "Tower-shield vanguard deflecting frontal light attacks.",
    weakness: "Break guard with 2 Blade Arts, heavy cleave, or deflected fireballs.",
  },
  "elf-archer": {
    summary: "High-precision elven archer firing arrow rain volleys.",
    weakness: "Close distance with Dash or deflect straight arrows.",
  },
  "elf-chanter": {
    summary: "Channels starlight buffs and heals nearby legion allies.",
    weakness: "Interrupt the chant with heavy hits or Vine Bind.",
  },
  "elf-blade": {
    summary: "Swift elven spellblade combining thrusts and arcane arcs.",
    weakness: "Parry the lunging thrust to open a riposte window.",
  },
  "rift-sword": {
    summary: "Rift vanguard swordsman guarding the Shattered Mirror Bridge.",
    weakness: "Parry his sweeping arc and break poise with Blade Arts.",
  },
  "rift-saber": {
    summary: "Swift eclipse-saber assassin partnering with Veil.",
    weakness: "Watch the dash-slash telegraph and counter with RMB Parry.",
  },
  "rift-witch": {
    summary: "Cycles fireball, arcane snare bind, and floor detonation behind an Aegis.",
    weakness: "Shatter her Aegis with reflected fireballs or Vine Bind.",
  },
  "frost-warden": {
    summary: "Summons sliding frost pillars and chilling halberd slams.",
    weakness: "Vault over frost pillars and punish after the slam.",
  },
  "chime-sylph": {
    summary: "Airborne wind-lance spirit summoning resonant updraft bells.",
    weakness: "Ride the updrafts and intercept with Rising Tendril (E).",
  },
  "prism-weaver": {
    summary: "Deploys optical mirrors to refract sweeping prism beams.",
    weakness: "Shatter mirrors early or dash through the beam recovery.",
  },
  "abyss-halberdier": {
    summary: "Outland vanguard spearman with long-reach abyssal thrusts.",
    weakness: "Parry the thrust glint to open an immediate counter.",
  },
  "abyss-imp": {
    summary: "Floating lantern imp firing predictive abyssal fireballs.",
    weakness: "Deflect fireballs back or intercept with aerial Blade Arts.",
  },
  "abyss-arbalest": {
    summary: "Long-range bolt sniper aiming with predictive lead.",
    weakness: "Watch the crimson sightline and deflect the bolt.",
  },
  "abyss-brute": {
    summary: "Heavy foundry juggernaut unleashing magma shockwaves.",
    weakness: "Jump the magma wave or parry the overhead slam.",
  },
  "abyss-forgemaster": {
    summary: "Deploys Dark Prisms that shield allies and fires abyssal bolts.",
    weakness: "Destroy the Dark Prism first to strip nearby shields.",
  },
};

export function tRoomName(roomIndex: number, loc: Locale = getLocale()): string {
  const idx = Math.max(0, Math.min(ROOM_TERM_IDS.length - 1, roomIndex));
  const base = term(ROOM_TERM_IDS[idx], loc);
  if (idx === 1) {
    return loc === "en-US" ? `${base} · Optional` : `${base} · 可选`;
  }
  return base;
}

export function tRegionName(regionIndex: number, loc: Locale = getLocale()): string {
  const idx = Math.max(0, Math.min(REGION_TERM_IDS.length - 1, regionIndex));
  return term(REGION_TERM_IDS[idx], loc);
}

export function tBossName(bossId: string, loc: Locale = getLocale()): string {
  const gid = `boss-${bossId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return bossId;
}

export function tCreatureName(kind: string, loc: Locale = getLocale()): string {
  const gid = `creature-${kind}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return kind;
}

export function tCreatureRole(kind: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (CREATURE_EN_META[kind]?.role ?? fallbackZh) : fallbackZh;
}

export function tCreatureWeakness(kind: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (CREATURE_EN_META[kind]?.weakness ?? fallbackZh) : fallbackZh;
}

export function tEliteName(eliteId: string, loc: Locale = getLocale()): string {
  const gid = `elite-${eliteId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return eliteId;
}

export function tEliteSummary(eliteId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (ELITE_EN_META[eliteId]?.summary ?? fallbackZh) : fallbackZh;
}

export function tEliteWeakness(eliteId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (ELITE_EN_META[eliteId]?.weakness ?? fallbackZh) : fallbackZh;
}

export function tSkillName(skillId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `skill-${skillId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return fallbackZh;
}

export function tBoonName(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `boon-${boonId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return fallbackZh;
}

export function tBoonTag(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (BOON_EN_META[boonId]?.tag ?? fallbackZh) : fallbackZh;
}

export function tBoonSummary(boonId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (BOON_EN_META[boonId]?.summary ?? fallbackZh) : fallbackZh;
}

export function tSynergyName(synId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `synergy-${synId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return fallbackZh;
}

export function tSynergySummary(synId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  return loc === "en-US" ? (SYNERGY_EN_SUMMARY[synId] ?? fallbackZh) : fallbackZh;
}

export function tTownDistrictName(districtId: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `district-${districtId}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return fallbackZh;
}

export function tRepTierLabel(tier: string, fallbackZh: string, loc: Locale = getLocale()): string {
  const gid = `rep-${tier}` as GlossaryId;
  if (gid in GLOSSARY) return term(gid, loc);
  return fallbackZh;
}

const LOG_PREFIX = "i18n:";

/** Encode a structured i18n log entry into Save.logs while staying a plain string. */
export function encodeLog(key: string, params?: TranslationParams): string {
  return params
    ? `${LOG_PREFIX}${JSON.stringify([key, params])}`
    : `${LOG_PREFIX}${JSON.stringify([key])}`;
}

const LEGACY_LOG_MAP: Record<string, string> = {
  "你穿过 GATE，来到晨露尚未散去的庭院。": "log.start",
  "晨星王女 · 艾蕾诺亚：你敛剑致礼退避，王女冷哼离去，高庭恢复宁静。":
    "log.princessApologize",
  "碎镜长桥暗蚀裂隙：击败维尔与鸦影后，桥心撕开了一道通往魔王先遣外域的隐蔽裂隙门。":
    "log.outlandGate",
};

/** Render either a structured i18n log entry or a legacy Chinese log string in the target locale. */
export function formatLogEntry(raw: string, loc: Locale = getLocale()): string {
  if (raw.startsWith(LOG_PREFIX)) {
    try {
      const parsed = JSON.parse(raw.slice(LOG_PREFIX.length));
      if (Array.isArray(parsed) && typeof parsed[0] === "string") {
        const key = parsed[0];
        const params =
          parsed[1] && typeof parsed[1] === "object"
            ? (parsed[1] as TranslationParams)
            : undefined;
        // Resolve localized boon/synergy names when stored by id
        if (key === "log.boon" && params && typeof params.boonId === "string") {
          const id = String(params.boonId);
          return t(
            key,
            {
              name: tBoonName(id, String(params.name ?? id), loc),
              summary: tBoonSummary(id, String(params.summary ?? ""), loc),
            },
            loc,
          );
        }
        if (key === "log.synergy" && params && typeof params.synId === "string") {
          const id = String(params.synId);
          return t(
            key,
            {
              names: tSynergyName(id, String(params.names ?? id), loc),
              summary: tSynergySummary(id, String(params.summary ?? ""), loc),
            },
            loc,
          );
        }
        return t(key, params, loc);
      }
    } catch {
      return raw;
    }
  }
  const mappedKey = LEGACY_LOG_MAP[raw];
  if (mappedKey) return t(mappedKey, undefined, loc);
  return raw;
}
