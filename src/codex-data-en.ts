import { localizeCodexEntry } from "./codex/localize-entry.ts";
import { localizeText } from "./i18n/localized-content.ts";
import { CAESAR_LOCALE, type Locale } from "./i18n/types.ts";
import {
  BOONS,
  BOON_IDS,
  SYNERGIES,
  SYNERGY_IDS,
  activeSynergies,
} from "./boons.ts";
import { BGM_TRACKS, type BgmTrackId } from "./bgm.ts";
import {
  BOSSES,
  BOSS_ORDER,
  gateOpenForSave,
  type BossId,
} from "./content/bosses.ts";
import { CHRONICLE_SPECS_EN } from "./content/codex-lore-en.ts";
import {
  CREATURES,
  CREATURE_KINDS,
  type CreatureKind,
} from "./content/creatures.ts";
import { ELITES, ELITE_KINDS, type EliteKind } from "./content/elites.ts";
import {
  BLINKS,
  PARRY_ENERGY,
  PARRY_WINDOW,
  SKILLS,
  SWORD_ATTACKS,
} from "./content/skills.ts";
import {
  codexBossRule,
  codexCreatureRule,
  codexDuelLandmarkRule,
  codexEliteRule,
  codexGardenRule,
  codexMorgaRule,
  codexOutlandRule,
  codexPrincessRule,
  codexSignetLandmarkRule,
  codexSkyGateOwned,
  codexTownLandmarkUnlocked,
  codexWestAssassinRule,
} from "./codex/rules.ts";
import type { CodexEntry } from "./codex-data.ts";
import {
  t,
  tBoonName,
  tBoonSummary,
  tBoonTag,
  tBossName,
  tCreatureName,
  tCreatureRole,
  tCreatureWeakness,
  tEliteName,
  tEliteSummary,
  tEliteWeakness,
  tRoomName,
  tSkillName,
  tSynergyName,
  tSynergySummary,
  term,
} from "./i18n/index.ts";
import {
  combatProps,
  encounters,
  prisms,
  rooms,
  springPads,
  wildSpawns,
} from "./level.ts";
import { names, type Save } from "./state.ts";
import { TOWN_DISCOVERY_KEYS } from "./town/level.ts";
import { hasSiviStarSignet } from "./town/reputation.ts";


const THEME_CHORUS_LINES: readonly string[] = [
  "No one pruned the branches",
  "Still the harvest came",
  "Heavy through the morning mist",
  "Wild and unashamed",
  "Tart upon a quiet tongue",
  "Sweet beneath the bruise",
  "Everything we left behind",
  "Still knew how to bloom",
  "(Oooooh, ooooh)",
];

const THEME_LYRICS: readonly (readonly string[])[] = [
  [
    "Rust along the iron garden gate",
    "Clover soaking through my boots",
    "Years ago we left this field to frost",
    "Left the orchard to its tangled roots",
  ],
  THEME_CHORUS_LINES,
  [
    "Small hands used to reach the lowest limb",
    "Basket swinging in the shade",
    "Now the grass is taller than my knees",
    "All our old stone markers fell away",
  ],
  THEME_CHORUS_LINES,
  [
    "I thought loss would leave the hillside bare",
    "Thought the winter took it all",
    "Funny how a seed remembers light",
    "Even buried by a fallen wall",
  ],
  THEME_CHORUS_LINES,
  [
    "One crisp apple in my coat",
    "Salt and rain upon my sleeve",
    "Morning clears across the ridge",
    "I am whole enough to leave",
    "(Oooooh, mmm)",
  ],
];

const CREATURE_EN: Record<
  CreatureKind,
  { summary: string; lore: string; related: string[] }
> = {
  moss: {
    summary:
      "Ground sentries dwelling along dew-slick mossy terraces; they advance steadily and flank behind you in groups.",
    lore: "Morning dew condenses on their leafy crowns first. Cautious alone, they close ranks the moment an ally falls.",
    related: ["skill:combo", "skill:parry", "elite:thorn"],
  },
  moth: {
    summary:
      "Winged shadows weaving between blossom boughs and pillars, swooping diagonally whenever you drop your guard.",
    lore: "They nest near windchimes and glass lanterns, staggering their flight altitudes to evade blind ground swings.",
    related: ["skill:rise", "skill:bloom", "boon:aerial-grace"],
  },
  spitter: {
    summary:
      "Mid-to-long-range skirmishers that hop backward to hold 240–380px range before firing crystalline thorn needles.",
    lore: "In Windchime Canopy and the final garden, they loose twin fan volleys—yet parrying their needles turns their own sting lethal.",
    related: ["skill:parry", "boon:bullet-reflect", "synergy:mirror-volley"],
  },
  crusher: {
    summary:
      "Heavy 5-HP stone-shelled bruisers with frontal super-armor during slam windups that unleash twin ground shockwaves.",
    lore: "Once stone-setting constructs of the Conservatory, only their hammering instinct remains—often shaking loose healing Dew Hearts.",
    related: ["skill:combo", "skill:aerial", "boon:heavy-cleave"],
  },
  stalker: {
    summary:
      "High-speed ambushers that blink behind you along a crimson-gold trail before lunging with an iai thrust.",
    lore: "Their blink always respects arena bounds; watch the crimson-gold flash and press RMB to Parry the instant you turn.",
    related: ["skill:parry", "boon:mirror-riposte", "boon:flash-step"],
  },
  spore: {
    summary:
      "Low-hovering luminescent sacs that ignite a crimson-gold fuse when approached or slain, blasting friend and foe alike.",
    lore: "Both hazard and ordnance: bat one into a crowded pack with a heavy cleave or Refracting Bough for chain clears.",
    related: ["skill:branch", "boon:spore-chain", "skill:props"],
  },
};

const ELITE_EN: Record<
  EliteKind,
  { accent: string; lore: string; related: string[] }
> = {
  thorn: {
    accent: "#d9b17a",
    lore: "Barbed dorsal plates deflect frontal light slashes in a shower of sparks—forcing flanks, heavy armor-breaks, or skills.",
    related: ["skill:combo", "skill:branch", "boon:streak-frenzy"],
  },
  gale: {
    accent: "#9fe8f2",
    lore: "Swept into frenzy by blossom winds, linking attacks with minimal recovery—yet yielding rich Light Energy when broken.",
    related: ["skill:parry", "boon:wind-feather", "boon:flash-step"],
  },
  warden: {
    accent: "#ffe7a4",
    lore: "Weaves protective light shields over allies within 420px; sever the tether with Vine Bind or focus it down first.",
    related: ["skill:bind", "boon:vine-siphon", "creature:crusher"],
  },
  venom: {
    accent: "#9bf27e",
    lore: "Saturated with stagnant blight-dew that pools underfoot on every strike; cleanse pools with Vine Bind and claim its Dew Heart.",
    related: ["skill:bind", "skill:aerial", "synergy:eternal-dew"],
  },
  mirage: {
    accent: "#8ae8ff",
    lore: "Splits off a 1-HP cyan prism decoy at half health to pincer you; burst down the true body with Dewbloom Whirl.",
    related: ["skill:bloom", "boon:spore-chain", "garden:3"],
  },
  thunder: {
    accent: "#7ceeff",
    lore: "Twin-crest duelist executing blazing through-slashes; only a crisp Parry severs its return-cut and lightning aftershock.",
    related: ["skill:parry", "creature:stalker", "boon:mirror-riposte"],
  },
  lotus: {
    accent: "#ff6b6b",
    lore: "Wields a dark-gold bow for triple fan volleys, snipes, and fiery backstep seals; deflect its burning arrows to break its draw.",
    related: ["skill:parry", "creature:spitter", "boon:mirror-riposte"],
  },
  knight: {
    accent: "#c484ff",
    lore: "Obsidian-armored greatsword knight chaining Void Bind into a super-armored Eclipse Cleave—mash Space/Shift or Parry to shatter the chains.",
    related: ["skill:parry", "creature:crusher", "skill:bind"],
  },
  "elf-shield": {
    accent: "#7ef5c8",
    lore: "High Court vanguard bearing a silver-leaf tower shield that blocks light slashes and reflects shots; break with heavy cleave, Parry, or flank.",
    related: ["skill:bind", "skill:parry", "elite:elf-archer"],
  },
  "elf-archer": {
    accent: "#9cf0c4",
    lore: "Canopy ranger backing the shield wall with twin silver arrows and raining arrow volleys; close the gap to disrupt its draw.",
    related: ["skill:branch", "skill:parry", "elite:elf-shield"],
  },
  "elf-chanter": {
    accent: "#f3d67a",
    lore: "Floating starlight chorister empowering elven allies with shields, heals, and haste; strike during its 1s chant aura to trigger backlash.",
    related: ["skill:aerial", "skill:branch", "elite:elf-blade"],
  },
  "elf-blade": {
    accent: "#ffd578",
    lore: "Tri-elemental spellblade cycling flame trails, frost slow-rings, and parriable arcane arcs while blinking away from light spam.",
    related: ["skill:parry", "elite:elf-chanter", "boon:mirror-riposte"],
  },
  "rift-sword": {
    accent: "#a86eff",
    lore: "Abyssal vanguard swordsman Veil on Shattered Mirror Bridge; uses double thrusts, dark sword-waves, and a counter-parry stance.",
    related: ["skill:parry", "elite:rift-saber", "garden:2"],
  },
  "rift-saber": {
    accent: "#ff5a7a",
    lore: "Paired with Veil, Eclipse Saber Crowshade channels crimson iai draws and leaping ground arcs; parry the crimson glint to break his tempo.",
    related: ["skill:parry", "elite:rift-sword", "garden:2"],
  },
  "rift-witch": {
    accent: "#c084fc",
    lore: "High arcanist Shamu floats behind a hexagonal crystal shield, casting strictly in order: Fireball → Star-Abyss Bind → Explosion.",
    related: ["skill:parry", "skill:branch", "garden:3", "garden:4"],
  },
  "frost-warden": {
    accent: "#7ee8ff",
    lore: "Antique thermal construct of the Old Gardener; two Chill hits cause Freeze, while slashing its Glass Icicles blasts them back into its core.",
    related: ["skill:parry", "skill:combo", "garden:1", "garden:3"],
  },
  "chime-sylph": {
    accent: "#8ef7cd",
    lore: "Winged acoustic construct of Windchime Canopy; pogo off its hanging resonance bells and ride the updraft after its gale dive.",
    related: ["skill:parry", "skill:air", "garden:4"],
  },
  "prism-weaver": {
    accent: "#ffe48a",
    lore: "Optical construct calibrating dawn angles on Shattered Mirror Bridge; flip its floating mirrors to bounce 2–4 dmg beams back into its core.",
    related: ["skill:parry", "skill:combo", "garden:2"],
  },
  "abyss-halberdier": {
    accent: "#e94fa8",
    lore: "Heavy outpost halberdier blocking frontal light hits before lunging; break guard with heavy cleaves, flanks, or a well-timed Parry.",
    related: ["outland:b1", "skill:parry", "chronicle:abyssal-vanguard"],
  },
  "abyss-imp": {
    accent: "#ff6848",
    lore: "Winged lantern imp patrolling Abyssal shafts with parriable crimson firebombs; pursue with Rising Tendril or air slashes.",
    related: ["outland:b1", "outland:b2", "skill:aerial"],
  },
  "abyss-arbalest": {
    accent: "#d984ff",
    lore: "Crossbow sentry armed with corrupted prism bolts; read its crimson sightline and Parry to send the bolt straight back.",
    related: ["outland:b1", "outland:b2", "skill:parry"],
  },
  "abyss-brute": {
    accent: "#ff7a54",
    lore: "Armored foundry sentinel swinging a molten chain-flail that sends twin lava waves; Parry the slam or leap overhead to punish.",
    related: ["outland:b2", "skill:aerial", "boss:morga"],
  },
  "abyss-forgemaster": {
    accent: "#ffb3f6",
    lore: "Dark foundry overseer summoning corrupted prisms to shield and buff Abyssal troops; shatter the prism to trigger an overload blast.",
    related: ["outland:b1", "outland:b2", "boss:morga"],
  },
};

const BOSS_EN: Record<
  BossId,
  {
    accent: string;
    trackId: BgmTrackId;
    titleSub: string;
    summary: string;
    tactics: string;
    lore: string;
  }
> = {
  "dew-crown": {
    accent: "#a8e6c6",
    trackId: "b1",
    titleSub: "Act I · Dewdrop Porch Duel",
    summary:
      "First crowned sentinel wrapped in briars (60 / 80 HP) with crisp 0.6s charge telegraphs designed to teach combat rhythm.",
    tactics:
      "Always opens with a straight charge—Parry (RMB) to open a 2s+ double-damage stagger window; at half HP, jump over its faster root-waves.",
    lore: "It knelt before the Dewlight Waystone listening for the first windchime until vines covered its eyes.",
  },
  twin: {
    accent: "#a8d8ff",
    trackId: "b2",
    titleSub: "Act II · Dual-Body Arena",
    summary:
      "Refracted twin shades (30 / 40 HP each) alternating flanking charges and leaps; felling one enrages the survivor.",
    tactics:
      "Use Refracting Bough (Q) to reposition and isolate one shade; Parry a charge then burst with Rising Tendril (E) + Dewbloom Whirl (R).",
    lore: "The shattered mirror bridge split one loyalty into two silhouettes that forgot how to rest.",
  },
  mirror: {
    accent: "#c9f4ea",
    trackId: "b3",
    titleSub: "Act III · Twin Glass-Shield Trial",
    summary:
      "70 / 90 HP Guardian opening with 2 glass mirror shields that deflect direct frontal slashes.",
    tactics:
      "Three ways to shatter shields: Parry its crystal lances back into it, cast Vine Bind (T) to strip a layer, or trigger Root-Vein Tremor.",
    lore: "Nothing hides beneath Windchime Canopy—only facing its own reflected strike can crack the shell.",
  },
  final: {
    accent: "#ffae85",
    trackId: "b4",
    titleSub: "Finale · Enraged From Heartbeat One",
    summary:
      "120 / 150 HP sentinel that awakens permanently enraged, chaining radiant bursts, leaps, and sweeping arcs immediately.",
    tactics:
      "Bring a complete Resonance Synergy! Use Azure Sky Dancer's triple jump over sweeps, Thousand-Mirror Volley on parries, and keep 45 Light Energy for V heal.",
    lore: "Before morning truly wakes, it bars the gate with one final question: will you keep warmth alive in these gardens?",
  },
};

const GARDEN_EN = [
  {
    sub: "ACT 01 · Gentle Threshold & First Duel",
    summary:
      "Sprouting porch ledges with 4 Dewlight Prisms, your first courtyard encounter, and the Dew-Crown Guardian.",
    lore: "The first beam of dawn falls here, teaching leap, Parry, Vine Bind, and Dewlight Blessings.",
  },
  {
    sub: "ACT 01 Optional · Wind-Whisper Detour",
    summary:
      "Twin-encounter brook detour lined with glass windflowers and spring buds, hiding early Blessings and Wind-Whisper Seals.",
    lore: "Windflowers reverse every eight seconds; travelers who walk the extra path earn wings for the bridges ahead.",
  },
  {
    sub: "ACT 02 · Bridge of Refracted Light",
    summary:
      "Suspended mirror spans with Stone-Shell Crushers, Burst Spores, and Twin-Shade Guardians waiting at the far end.",
    lore: "Shattering is not an ending—it is where light learns to bend.",
  },
  {
    sub: "ACT 02 · Sliding Leaf Conservatory",
    summary:
      "Glasshouse terraces anchored by Vine Bind (T), patrolled by Shadowblade Stalkers and Mirage Weavers.",
    lore: "A vine nimble enough to snare a shadow can also steady a trembling glass ledge.",
  },
  {
    sub: "ACT 03 · High-Altitude Wind Trial",
    summary:
      "High timber walkways beneath the Elven Sky-Gate, guarded by High Court patrols and the Mirror-Breaker Guardian.",
    lore: "The updraft lifts your cloak as long as you breathe beside the copper chimes first.",
  },
  {
    sub: "FINALE · Where Dawn Returns",
    summary:
      "Grand sanctuary uniting every creature and elite before two final gauntlets and the Final-Bloom Guardian.",
    lore: "No bloom need grow alone; push open the final gate, and the whole garden wakes beside you.",
  },
];

const TRACK_EN: Record<
  BgmTrackId,
  {
    bpm: number;
    cue: string;
    palette: string;
    lore: string;
    lyrics?: readonly (readonly string[])[];
  }
> = {
  theme: {
    bpm: 92,
    cue: "Title Screen · Main Departure Theme",
    palette: "Solo felt piano, plucked harp, and warm layered strings evoking the Wild Orchard.",
    lore: "The slumbering orchard motif that gently returns in the finale, Dawn After the Battle.",
    lyrics: THEME_LYRICS,
  },
  s1: {
    bpm: 88,
    cue: "Act I · Dewdrop Porch & Shallow Brook",
    palette: "Felt piano, harp, dew-bright celesta, and soft cello sustain.",
    lore: "Sets a tender, luminous breathing rhythm for your first steps through morning mist.",
  },
  s2: {
    bpm: 104,
    cue: "Act II · Shattered Mirror Bridge & Conservatory",
    palette: "Crystalline marimba and glass harmonica highlighting cool reflections and echoes.",
    lore: "Spatial motifs signal vertical glasshouse leaps and lurking Shadowblade Stalkers.",
  },
  s3: {
    bpm: 114,
    cue: "Act III / Finale · Windchime Canopy & Sanctuary",
    palette: "Airy flute melody, swaying copper windchimes, and flowing string ensembles.",
    lore: "Carries high-altitude buoyancy mixed with the solemn hush before the final duel.",
  },
  s4: {
    bpm: 138,
    cue: "All Acts · Vine-Locked Arena Encounters",
    palette: "Frame drums and taiko driving crisp staccato strings and nimble flute lines.",
    lore: "Leaves low-mid space clean so every steel Parry clang and shield shatter rings clear.",
  },
  b1: {
    bpm: 126,
    cue: "Act I Boss · Dew-Crown Guardian",
    palette: "Ceremonial violin/cello ostinato swelling with urgent percussion upon enrage.",
    lore: "Steady, commanding beats frame the 0.6s charge telegraph for clear parry timing.",
  },
  b2: {
    bpm: 134,
    cue: "Act II Boss · Twin-Shade Guardians",
    palette: "Dual violin and cello canon chasing in call-and-response counterpoint.",
    lore: "Mirrors the twin shades' flanking pressure through two interwoven lead voices.",
  },
  b3: {
    bpm: 132,
    cue: "Act III Boss · Mirror-Breaker Guardian",
    palette: "Crisp harpsichord, glockenspiel, and syncopated bowed strings.",
    lore: "Symmetrical rhythmic pulses guide players naturally into deflecting crystal lances.",
  },
  b4: {
    bpm: 150,
    cue: "Finale Boss · Final-Bloom Guardian",
    palette: "Enraged from bar one: full brass, rapid strings, heavy timpani, and soaring dewlight variations.",
    lore: "Waits for no phase transition—every note carries the full weight of dawn's return.",
  },
  p1: {
    bpm: 92,
    cue: "Hidden Encounter · Morningstar Princess Arrival",
    palette: "Moonlit waltz of crystal harp, celesta, warm cello, and ethereal soprano vocalise.",
    lore: "Graceful royal poise masking unmistakable authority during your fateful choice.",
  },
  p2: {
    bpm: 148,
    cue: "Hidden Boss · Morningstar Princess Elenoa",
    palette: "Soaring soprano chant, rapid violin runs, starlight harp arpeggios, gothic organ, and taiko.",
    lore: "Twin vocal layers weave Elenoa's dual-cast spellblade rhythm, peaking in Phase 2.",
  },
  e00: {
    bpm: 80,
    cue: "Ending · After Defeating Final-Bloom Guardian",
    palette: "All percussion lifted away, leaving only intimate solo piano and string quartet.",
    lore: "Reprises Misty Morning Garden and Wild Orchard to announce the true arrival of dawn.",
  },
  d1: {
    bpm: 112,
    cue: "Outland B1 · Abyssal Outpost Exploration",
    palette: "Cold iron percussion, brooding contrabass drones, obsidian chimes, and dark prism hums.",
    lore: "Resonates beneath Shattered Mirror Bridge as chains and violet embers glow in the dark.",
  },
  d2: {
    bpm: 120,
    cue: "Outland B2 · Abyssal Foundry",
    palette: "Subterranean forge rhythms, heavy brass swells, anvil strikes, and molten bass ostinatos.",
    lore: "Takes over as you descend into B2 toward the beating heart of the Abyssal Foundry.",
  },
  db1: {
    bpm: 146,
    cue: "Outland Boss · Forge Lord Morga",
    palette: "Colossal chain-hammer war drums, sharp symphonic brass, dark choir, and surging Phase 2 strings.",
    lore: "Titanic battle anthem forged for Morga's chained cleaves and core-meltdown laser.",
  },
  t1: {
    bpm: 96,
    cue: "Sivi Frontier · Morning Mist Town & Windwatch Cliff",
    palette: "Nylon acoustic guitar, lute arpeggios, French folk accordion, bamboo whistle, and warm pizzicato.",
    lore: "Greets you the moment the rusted iron gate opens onto autumn maples and smithy embers.",
  },
  t2: {
    bpm: 112,
    cue: "Morning Mist Tavern · Hearth, Ale & Vanguard Trio",
    palette: "Lively Celtic fiddle, hearthside guitar, mandolin strums, playful accordion, and tambourine.",
    lore: "Spills out warm amber cheer where Roland, Vena, and Toby wait on the royal column.",
  },
  t3: {
    bpm: 104,
    cue: "Archon Manor · Sewer Black Market & Stealth",
    palette: "Tiptoe pizzicato strings, bass clarinet, bassoon lead, harpsichord, and dry woodblock.",
    lore: "Sly chamber mischief accompanying midnight archives, dozing clerks, and Grayrat's dock.",
  },
  t4: {
    bpm: 142,
    cue: "Wanted ★2–★3 · Windwatch Cliff Duel with Roland",
    palette: "Urgent bronze bell tolls, racing violins, snare rolls, knightly horns, and clashing steel.",
    lore: "Ignites the moment curfew bells sound or Roland draws his greatsword on Windwatch Cliff.",
  },
  m1: {
    bpm: 108,
    cue: "Elven Sky-Gate · Moon-Stag Serena Cutscene",
    palette: "Delicate music-box celesta and harp waltz in 3/4, silver flute, and cheeky pizzicato (softly ducked for dialogue).",
    lore: "A shimmering lunar waltz capturing Serena's silver antlers, Moon Mirror, and playful teasing.",
  },
};

function creatureGardensEn(typeIndex: number, locale: Locale): string[] {
  const found = new Set<number>();
  for (const s of wildSpawns) {
    if (s.type === typeIndex) found.add(s.room);
  }
  for (const a of encounters) {
    if ([...a.wave, ...a.wave2].some((w) => w.type === typeIndex)) {
      found.add(a.room);
    }
  }
  return [...found].sort((a, b) => a - b).map((r) => tRoomName(r, locale));
}

function buildSearchText(parts: readonly (string | undefined)[]): string {
  return parts.filter(Boolean).join(" ").toLowerCase();
}

export function buildCodexEntriesEn(
  save: Save,
  options: {
    locale?: Locale;
    started?: boolean;
    previewTrack?: BgmTrackId | null;
    maxAirJumps?: number;
  } = {},
): CodexEntry[] {
  // Assemble English names, stats and interpolated descriptions before rotating once.
  const locale = options.locale ?? "en-US";
  const LOC = locale === CAESAR_LOCALE ? "en-US" : locale;
  const tx = (text: string) => localizeText(text, LOC);
  const entries: CodexEntry[] = [];
  const started = !!options.started;
  const previewTrack = options.previewTrack ?? null;
  const maxAirJumps = options.maxAirJumps ?? 1;

  // === Vol. I: Creatures (6) ===
  CREATURE_KINDS.forEach((kind, typeIdx) => {
    const def = CREATURES[kind];
    const meta = CREATURE_EN[kind];
    const name = tCreatureName(kind, LOC);
    const role = tCreatureRole(kind, def.role, LOC);
    const weakness = tCreatureWeakness(kind, def.weakness, LOC);
    const { count, unlocked } = codexCreatureRule(save, kind);
    const habitats = creatureGardensEn(typeIdx, LOC);
    entries.push({
      id: `creature:${kind}`,
      category: "creatures",
      kind: "creature",
      artKey: kind,
      title: name,
      subtitle: localizeText("{p0} · Habitats: {p1}", LOC, { p0: role, p1: habitats.join(" / ") || tx("All Gardens") }),
      tag: localizeText("ENEMY 0{p0}", LOC, { p0: typeIdx + 1 }),
      accent:
        kind === "spitter"
          ? "#9ef5b9"
          : kind === "crusher"
            ? "#f7c59f"
            : kind === "stalker"
              ? "#ff94b8"
              : kind === "spore"
                ? "#d6ff9e"
                : "#b8e6d2",
      unlocked: unlocked,
      count,
      summary: meta.summary,
      tactics: unlocked
        ? weakness
        : localizeText("Unrecorded specimen: defeat 1 in {p0} to unlock weakness analysis.", LOC, { p0: habitats.slice(0, 2).join(tx(" or ")) }),
      lore: meta.lore,
      stats: [
        { label: "Base HP", value: localizeText("{p0} HP", LOC, { p0: def.baseHp }), pct: Math.round((def.baseHp / 5) * 100), tone: "dew" },
        { label: "Chase Speed", value: localizeText("{p0} px/s", LOC, { p0: def.chase }), pct: Math.min(100, Math.round((def.chase / 180) * 100)), tone: "violet" },
        { label: "Attack Reach", value: localizeText("{p0} px", LOC, { p0: def.strikeRange }), pct: Math.min(100, Math.round((def.strikeRange / 450) * 100)), tone: "gold" },
        { label: "Telegraph", value: localizeText("{p0}s", LOC, { p0: def.windup.toFixed(2) }), pct: Math.min(100, Math.round(def.windup * 100)), tone: "ember" },
      ],
      relatedIds: meta.related,
      searchText: buildSearchText([name, role, weakness, meta.summary, meta.lore, ...habitats]),
    });
  });

  // === Vol. II: Elites (23) + Guardians (4) + Hidden Bosses (3) ===
  for (const kind of ELITE_KINDS) {
    const def = ELITES[kind];
    const meta = ELITE_EN[kind];
    const name = tEliteName(kind, LOC);
    const summary = tEliteSummary(kind, def.summary, LOC);
    const weakness = tEliteWeakness(kind, def.weakness, LOC);
    const { count, unlocked } = codexEliteRule(save, kind);
    entries.push({
      id: `elite:${kind}`,
      category: "bosses",
      kind: "elite",
      artKey: kind,
      title: localizeText("Elite · {p0}", LOC, { p0: name }),
      subtitle: summary,
      tag: "Elite Variant",
      accent: meta.accent,
      unlocked: unlocked,
      count,
      summary: localizeText("{p0} Grants +{p1} Light Energy when defeated.", LOC, { p0: summary, p1: def.dropEnergy }),
      tactics: unlocked
        ? weakness
        : localizeText("Slay 1 Elite {p0} in the gardens or Abyssal Outland to unlock full tactical dossier.", LOC, { p0: name }),
      lore: meta.lore,
      stats: [
        { label: "Bonus HP", value: localizeText("+{p0} HP", LOC, { p0: def.hp }), pct: Math.min(100, Math.round((def.hp / 27) * 100)), tone: "gold" },
        { label: "Speed Scale", value: `${Math.round(def.speed * 100)}%`, pct: Math.min(100, Math.round((def.speed / 1.4) * 100)), tone: "dew" },
        { label: "Light Drop", value: `+${def.dropEnergy}`, pct: Math.min(100, def.dropEnergy * 3), tone: "violet" },
        { label: "Defeated", value: `${count}`, pct: Math.min(100, count * 20), tone: "ember" },
      ],
      relatedIds: meta.related,
      searchText: buildSearchText([name, summary, weakness, meta.lore]),
    });
  }

  for (const id of BOSS_ORDER) {
    const def = BOSSES[id];
    const meta = BOSS_EN[id];
    const name = tBossName(id, LOC);
    const { cleared, count, unlocked, canRematch } = codexBossRule(save, id, started);
    entries.push({
      id: `boss:${id}`,
      category: "bosses",
      kind: "boss",
      artKey: id,
      title: name,
      subtitle: meta.titleSub,
      tag: cleared ? "Guardian · Cleared" : "Act Guardian",
      accent: meta.accent,
      unlocked,
      owned: cleared,
      count,
      summary: meta.summary,
      tactics: unlocked
        ? meta.tactics
        : localizeText("Sealed dossier: face {p0} at their sanctuary gate to record tactical countermeasures.", LOC, { p0: name }),
      lore: meta.lore,
      stats: [
        { label: "Normal HP", value: `${def.normalHp}`, pct: Math.min(100, (def.normalHp / 150) * 100), tone: "ember" },
        { label: "Challenge HP", value: `${def.challengeHp}`, pct: Math.min(100, (def.challengeHp / 150) * 100), tone: "violet" },
        { label: "Glass Shields", value: `${def.shield ?? 0}`, pct: (def.shield ?? 0) * 45, tone: "dew" },
        { label: "Victories", value: `${count}`, pct: Math.min(100, count * 35), tone: "gold" },
      ],
      relatedIds: [`bgm:${meta.trackId}`, "chronicle:crown-wardens"],
      action: canRematch
        ? { kind: "rematch", target: id, label: localizeText("Challenge {p0}", LOC, { p0: name }) }
        : undefined,
      searchText: buildSearchText([name, meta.titleSub, meta.summary, meta.tactics, meta.lore]),
    });
  }

  // Hidden Boss 1: Morningstar Princess Elenoa
  const {
    count: princessCount,
    unlocked: princessUnlocked,
    canRematch: princessCanRematch,
  } = codexPrincessRule(save, started);
  entries.push({
    id: "boss:elf-princess",
    category: "bosses",
    kind: "boss",
    artKey: "elf-princess",
    title: term("elven-sovereign", LOC),
    subtitle: "Hidden Sovereign · Dual-Cast Spellblade of Windchime Canopy",
    tag: princessUnlocked ? "Hidden Boss · Recorded" : "Hidden Boss",
    faction: "Celestial High Court · First Princess",
    accent: "#f5b4e0",
    unlocked: princessUnlocked,
    owned: princessUnlocked,
    count: princessCount,
    summary:
      "First Princess of the Celestial Court patrolling Windchime Canopy. Even in Challenge difficulty, she fights strictly with a standard rapier and dual-cast arts—leaving her Noble Regalia in the citadel and withholding Super-Tier Magic to protect the gardens.",
    tactics: princessUnlocked
      ? "Read her twin chant slots: Parry (RMB) her starlight thrusts and arcane waves, leap over rose-gold ground flares, and interrupt Phase 2 Morningstar Awakening with well-timed Vine Bind or bursts."
      : "Sealed sovereign dossier: stand against the Celestial High Court ambush on Windchime Canopy to record her combat archive.",
    lore: "She bows before drawing steel, and holds back the sky-shattering storm in her palm out of respect for the Old Gardener's terraces.",
    stats: [
      { label: "Combat Style", value: "Dual-Cast", pct: 95, tone: "violet" },
      { label: "Restraint", value: "No Regalia", pct: 100, tone: "dew" },
      { label: "Challenge AI", value: "Adaptive", pct: 92, tone: "ember" },
      { label: "Encounters", value: `${princessCount}`, pct: Math.min(100, princessCount * 50), tone: "gold" },
    ],
    relatedIds: ["bgm:p1", "bgm:p2", "chronicle:morning-star-etiquette", "landmark:elven-sky-gate"],
    action: princessCanRematch
      ? {
          kind: "rematch",
          target: "elf-princess",
          label: "Challenge Princess Again",
        }
      : undefined,
    searchText: buildSearchText([
      term("elven-sovereign", LOC),
      "hidden boss",
      "dual-cast",
      "noble regalia",
      "super-tier magic",
      "windchime canopy",
    ]),
  });

  // Hidden Boss 2: Forge Lord Morga
  const {
    cleared: morgaCleared,
    count: morgaCount,
    unlocked: morgaUnlocked,
  } = codexMorgaRule(save);
  entries.push({
    id: "boss:morga",
    category: "bosses",
    kind: "boss",
    artKey: "morga",
    title: term("boss-morga", LOC),
    subtitle: "Abyssal Outland B2 Boss · Chained Foundry Titan",
    tag: morgaCleared ? "Abyssal Boss · Sealed" : "Abyssal Boss",
    faction: "Abyssal Outland · Forge Lord",
    accent: "#ff6848",
    unlocked: morgaUnlocked,
    owned: morgaCleared,
    count: morgaCount,
    summary:
      "Master of the subterranean Abyssal Foundry beneath Shattered Mirror Bridge. Wields a molten chain-cleaver and corrupted prism cores, entering Core Meltdown at half HP.",
    tactics: morgaUnlocked
      ? "Parry his horizontal chain cleaves, leap over molten floor shockwaves, shatter corrupted prisms to stun his furnace, and duck beneath or leap past the sweeping Meltdown Laser."
      : "Sealed dossier: descend into the Abyssal Foundry bottom tier beneath Shattered Mirror Bridge to record his forge tactics.",
    lore: "When Morga's anvil falls silent, both the Elven Sky-Gate above and Blacksmith Ulf's forge outside Mount Rafael feel the calm.",
    stats: [
      { label: "Domain", value: "Outland B2", pct: 90, tone: "ember" },
      { label: "Phase 2", value: "Meltdown", pct: 96, tone: "violet" },
      { label: "Reward", value: "Forge Seal", pct: 100, tone: "gold" },
      { label: "Victories", value: `${morgaCount}`, pct: Math.min(100, morgaCount * 50), tone: "dew" },
    ],
    relatedIds: ["outland:b2", "bgm:db1", "chronicle:abyssal-vanguard"],
    searchText: buildSearchText([
      term("boss-morga", LOC),
      term("abyssal-foundry", LOC),
      term("relic-outland-seal", LOC),
      "meltdown",
    ]),
  });

  // Hidden Boss 3: Mistveil Shadow (West Assassin)
  const {
    defeated: westDefeated,
    bestParries: westBestParries,
    count: westCount,
    unlocked: westUnlocked,
  } = codexWestAssassinRule(save);
  entries.push({
    id: "boss:west-assassin",
    category: "bosses",
    kind: "boss",
    artKey: "west-assassin",
    title: `??? · ${term("west-assassin", LOC)}`,
    subtitle: "Broken Sivi Post Road · Anonymous 20-Slash Sweeper",
    tag: westDefeated ? "Nameless Pact · Weathered" : "Mysterious Ambush",
    faction: "Origin Continent · Causality-Veiled Contract",
    accent: "#d6dce8",
    unlocked: westUnlocked,
    owned: westDefeated,
    count: westCount,
    summary: westUnlocked
      ? "A faceless high-speed assassin guarding the western mist beyond the Sheared Stele, unleashing a dynamic 20-slash cadence mixing rapid snaps, deceptive delayed holds, and crimson side-swap feints."
      : "Sealed rumor: even the royal Moon Mirror sees only gray causality-erased fog beyond the Sheared Stele at the western edge of Morning Mist Town.",
    tactics: westUnlocked
      ? "Never mash Parry on the red feint glint or raised-blade hold—wait for the final 0.12s pure-white true flash! Surviving all 20 slashes awards the Nameless Pact Shard and 20 Bead Coins."
      : "Head west past Morning Mist Town's Lookout Slope to the Sheared Stele on the Broken Sivi Post Road to trigger and record this anomaly.",
    lore: "Even Moon-Stag Serena's royal Moon Mirror sees only causality-erased gray fog along that road (probably...?).",
    stats: [
      { label: "Barrage", value: "20 Slashes", pct: 100, tone: "ember" },
      { label: "Best Parries", value: `${westBestParries}/20`, pct: (westBestParries / 20) * 100, tone: "gold" },
      { label: "True Flash", value: localizeText("{p0}s", LOC, { p0: "0.12" }), pct: 95, tone: "violet" },
      { label: "Reward", value: "Pact Shard", pct: westDefeated ? 100 : 25, tone: "dew" },
    ],
    relatedIds: ["landmark:morning-mist-town", "chronicle:origin-continent-sivi", "chronicle:moon-princess-serena"],
    searchText: buildSearchText([
      term("west-assassin", LOC),
      term("relic-assassin-shard", LOC),
      "twenty-slash",
      "feint",
      "broken sivi post road",
    ]),
  });

  // === Vol. III: Boons (12) & Synergies (6) ===
  for (const id of BOON_IDS) {
    const def = BOONS[id];
    const name = tBoonName(id, def.name, LOC);
    const tag = tBoonTag(id, def.tag, LOC);
    const summary = tBoonSummary(id, def.summary, LOC);
    const owned = save.boons.includes(id);
    const relatedSyn = SYNERGY_IDS.filter((sid) =>
      SYNERGIES[sid].requires.includes(id),
    ).map((sid) => `synergy:${sid}`);
    entries.push({
      id: `boon:${id}`,
      category: "boons",
      kind: "boon",
      artKey: id,
      title: name,
      subtitle: `${tag} · ${summary}`,
      tag,
      accent: def.accent,
      unlocked: true,
      owned,
      summary,
      tactics:
        relatedSyn.length > 0
          ? localizeText("Pairs with partner blessings to awaken {p0}.", LOC, { p0: relatedSyn.map((r) => { const sid = r.slice("synergy:".length); return tSynergyName(sid, SYNERGIES[sid as keyof typeof SYNERGIES]?.name ?? sid, LOC); }).join(" / ") })
          : "Standalone Dewlight Blessing effective across every garden and boss arena.",
      lore: "Condensed from pure morning dew at cleared encounter altars; every blessing subtly reshapes your blade-dance.",
      stats: [
        { label: "Archetype", value: tag, pct: 75, tone: "dew" },
        { label: "Status", value: owned ? "Active" : "Available", pct: owned ? 100 : 30, tone: "gold" },
      ],
      relatedIds: relatedSyn,
      searchText: buildSearchText([name, tag, summary]),
    });
  }

  const activeSynIds = new Set(activeSynergies(save.boons).map((s) => s.id));
  for (const id of SYNERGY_IDS) {
    const def = SYNERGIES[id];
    const name = tSynergyName(id, def.name, LOC);
    const summary = tSynergySummary(id, def.summary, LOC);
    const owned = activeSynIds.has(id);
    const reqNames = def.requires.map((b) => tBoonName(b, BOONS[b].name, LOC));
    entries.push({
      id: `synergy:${id}`,
      category: "boons",
      kind: "synergy",
      artKey: id,
      title: localizeText("Synergy · {p0}", LOC, { p0: name }),
      subtitle: `${reqNames.join(" + ")}`,
      tag: "Resonance Synergy",
      accent: def.accent,
      unlocked: true,
      owned,
      summary,
      tactics: localizeText("Hold both {p0} in the same run (Blacksmith Ulf's Dew-Spirit Boon Fuse increases synergy odds).", LOC, { p0: reqNames.join(tx(" and ")) }),
      lore: "When two harmonious drops of morning dew meet on one blade, the Old Gardener's resonance sings again.",
      stats: [
        { label: "Requires", value: "2 Blessings", pct: 100, tone: "violet" },
        { label: "Status", value: owned ? "Resonating" : "Dormant", pct: owned ? 100 : 25, tone: "gold" },
      ],
      relatedIds: def.requires.map((b) => `boon:${b}`),
      searchText: buildSearchText([name, summary, ...reqNames]),
    });
  }

  // === Vol. IV: Skills & Combat Mechanics (10) ===
  const skillEntries: Array<{
    id: string;
    artKey: string;
    title: string;
    subtitle: string;
    tag: string;
    accent: string;
    summary: string;
    tactics: string;
    lore: string;
    stats: CodexEntry["stats"];
    relatedIds: string[];
  }> = [
    {
      id: "skill:combo",
      artKey: "combo",
      title: "3-Hit Light & Heavy Blade Combo",
      subtitle: "LMB · 3rd Hit Armor-Breaking Cleave",
      tag: "Core Swordplay",
      accent: "#9ef5d8",
      summary: localizeText("Three-stage lantern-blade combo ({p0} attacks). The third finisher deals heavy poise damage and breaks frontal shields.", LOC, { p0: Object.keys(SWORD_ATTACKS).length }),
      tactics: "Use quick 1–2 cuts to build Light Energy, then commit to the 3rd heavy cleave to shatter Bramble Carapace and Sivi tower shields.",
      lore: "Unfussy and balanced—every cut restores a droplet of Light Energy on contact.",
      stats: [
        { label: "Chain", value: "3 Hits", pct: 80, tone: "dew" },
        { label: "3rd Hit", value: "Armor Break", pct: 100, tone: "ember" },
      ],
      relatedIds: ["skill:air", "skill:parry", "boon:heavy-cleave"],
    },
    {
      id: "skill:air",
      artKey: "air",
      title: "Aerial Horizontal Slash",
      subtitle: "Midair LMB · Hover-Cut & Pogo Follow-Up",
      tag: "Aerial Swordplay",
      accent: "#88f0ff",
      summary: "Crisp horizontal slash usable midair to intercept Dew Moths, Chime Sylphs, and suspended resonance bells.",
      tactics: "Pair with Rising Tendril (E) and Skyborne Edge to stay airborne above ground shockwaves.",
      lore: "Light enough to hold your breath between two gusts of canopy wind.",
      stats: [
        { label: "Air Jumps", value: `${maxAirJumps}`, pct: Math.min(100, maxAirJumps * 45), tone: "dew" },
        { label: "Control", value: "Full Drift", pct: 90, tone: "gold" },
      ],
      relatedIds: ["skill:rise", "skill:aerial", "boon:aerial-grace"],
    },
    {
      id: "skill:branch",
      artKey: "branch",
      title: `Q · ${tSkillName("branch", SKILLS.branch.name, LOC)}`,
      subtitle: localizeText("Cost {p0} Light Energy · Blink-Slash & Free 2nd Stage", LOC, { p0: SKILLS.branch.cost }),
      tag: "Blade Art",
      accent: "#8ef7cd",
      summary: localizeText("Dashes through foes in a flash of refracted light ({p0} blink-enabled arts), unlocking a free second-stage follow-up cut inside its window.", LOC, { p0: Object.keys(BLINKS).length }),
      tactics: "Slip behind tower shields, punt Burst Spores into crowds, or double-dash across Twin-Shade crossfire.",
      lore: "Borrowed from the way morning sun threads through orchard boughs.",
      stats: [
        { label: "Light Cost", value: `${SKILLS.branch.cost}`, pct: SKILLS.branch.cost * 2, tone: "violet" },
        { label: "2nd Stage", value: "Free", pct: 100, tone: "gold" },
      ],
      relatedIds: ["boon:flash-step", "synergy:blink-waltz"],
    },
    {
      id: "skill:rise",
      artKey: "rise",
      title: `E · ${tSkillName("rise", SKILLS.rise.name, LOC)}`,
      subtitle: localizeText("Cost {p0} Light Energy · Rising Uppercut Launcher", LOC, { p0: SKILLS.rise.cost }),
      tag: "Blade Art",
      accent: "#ffe7a4",
      summary: "Sweeps upward in an emerald arc that launches light foes, strikes hovering elites, and gains extra elevation.",
      tactics: "Chain directly from a Parry stagger into E + R (Dewbloom Whirl) for devastating aerial burst.",
      lore: "Like a spring tendril shooting straight toward the glasshouse roof.",
      stats: [
        { label: "Light Cost", value: `${SKILLS.rise.cost}`, pct: SKILLS.rise.cost * 2, tone: "violet" },
        { label: "Elevation", value: "High Lift", pct: 90, tone: "dew" },
      ],
      relatedIds: ["skill:air", "skill:bloom", "boon:aerial-grace"],
    },
    {
      id: "skill:bloom",
      artKey: "bloom",
      title: `R · ${tSkillName("bloom", SKILLS.bloom.name, LOC)}`,
      subtitle: localizeText("Midair Only · Cost {p0} Light Energy · 3-Hit Bi-Directional Pull Vortex", LOC, { p0: SKILLS.bloom.cost }),
      tag: "Blade Art",
      accent: "#ffae85",
      summary: localizeText("Spends {p0} Light Energy in midair to unleash a 3-hit bi-directional blossom vortex ({p1}px each side) that pulls enemies inward while slowing fall speed for the first 0.48s.", LOC, { p0: SKILLS.bloom.cost, p1: SKILLS.bloom.hits[0].reach }),
      tactics: "Chains cleanly out of Rising Tendril (E) or a double jump to cluster hovering foes and break guards—does not clear projectiles (use RMB Parry instead).",
      lore: "A full ring of morning light that refuses to leave your back unguarded.",
      stats: [
        { label: "Light Cost", value: `${SKILLS.bloom.cost}`, pct: SKILLS.bloom.cost * 2, tone: "violet" },
        { label: "Arc", value: "360°", pct: 100, tone: "ember" },
      ],
      relatedIds: ["boon:light-dance", "synergy:petal-storm"],
    },
    {
      id: "skill:parry",
      artKey: "parry",
      title: localizeText("RMB · {p0}", LOC, { p0: term("parry", LOC) }),
      subtitle: localizeText("Window {p0}ms · +{p1} Light Energy & Riposte", LOC, { p0: (PARRY_WINDOW * 1000).toFixed(0), p1: PARRY_ENERGY }),
      tag: "Core Defense",
      accent: "#c9f4ea",
      summary: localizeText("Raise your blade to deflect melee strikes and projectiles within a {p0}ms window—restoring Light Energy, triggering Riposte, and reflecting shots back at foes.", LOC, { p0: (PARRY_WINDOW * 1000).toFixed(0) }),
      tactics: "The universal answer to Dew-Crown charges, Mirror-Breaker lances, Siege Ballista bolts, and Mistveil Shadow's 20-slash barrage.",
      lore: "A calm edge turns even a titan's momentum back upon itself.",
      stats: [
        { label: "Window", value: localizeText("{p0} ms", LOC, { p0: (PARRY_WINDOW * 1000).toFixed(0) }), pct: 85, tone: "dew" },
        { label: "Light Gain", value: `+${PARRY_ENERGY}`, pct: 95, tone: "gold" },
      ],
      relatedIds: ["boon:mirror-riposte", "boon:bullet-reflect", "synergy:mirror-volley"],
    },
    {
      id: "skill:bind",
      artKey: "bind",
      title: localizeText("T · {p0} & Cleanse", LOC, { p0: term("vine-bind", LOC) }),
      subtitle: "Snare Foes · Anchor Platforms · Strip Shields · Yank Grates",
      tag: "Utility Art",
      accent: "#7ef5b4",
      summary: "Whips living dew-vines forward to immobilize elites, lock sliding Conservatory leaves, cleanse venom pools, strip glass shields, and tear open rusted grates in Morning Mist Town.",
      tactics: "Hold 25 Light Energy in reserve to interrupt charging bosses or yank open the Archon Manor basement grate.",
      lore: "The Old Gardener's vines still recognize a lantern-bearer's voice.",
      stats: [
        { label: "Control", value: "Hard Snare", pct: 95, tone: "dew" },
        { label: "Utility", value: "Multi-Use", pct: 100, tone: "gold" },
      ],
      relatedIds: ["boon:vine-siphon", "synergy:root-quake", "chronicle:vines-and-winds"],
    },
    {
      id: "skill:heal",
      artKey: "heal",
      title: `V · ${term("boon-dew-vitality", LOC)}`,
      subtitle: "45 Light Energy (or Free Warm Ale Flask) · Restore +1 Heart",
      tag: "Recovery",
      accent: "#9ef5c8",
      summary: "Condenses 45 Light Energy into a soothing dew-pulse that restores 1 Heart. When carrying a Traveler's Warm Ale Flask from Morning Mist Tavern, V heals +1 Heart and refills Light Energy for free at low energy.",
      tactics: "Heal during boss recovery windows rather than mid-charge; stack Eternal Dewspring for automatic shield reinforcement.",
      lore: "A quiet breath in the mist is worth more than a reckless swing.",
      stats: [
        { label: "Light Cost", value: "45", pct: 45, tone: "violet" },
        { label: "Flask Backup", value: "Up to 2", pct: 100, tone: "gold" },
      ],
      relatedIds: ["boon:dew-vitality", "synergy:eternal-dew"],
    },
    {
      id: "skill:aerial",
      artKey: "aerial",
      title: "Jump, Double-Jump & Spring Buds",
      subtitle: localizeText("Space · Shift Dash · {p0} Courtyard Spring Buds", LOC, { p0: springPads.length }),
      tag: "Mobility",
      accent: "#9fe8f2",
      summary: "Fluid double-jump (triple with Azure Sky Dancer), invulnerable Shift dash, wall-slide bracing, and bouncy dew-buds & market canopies.",
      tactics: "Use Shift's brief i-frames to phase through sweeps, and chain market canopy bounces to reach Morning Mist Town's Clocktower Belfry.",
      lore: "Where stone paths end, wind and awning carry the nimble onward.",
      stats: [
        { label: "Spring Buds", value: `${springPads.length}`, pct: 80, tone: "dew" },
        { label: "Dash", value: "i-Frames", pct: 90, tone: "gold" },
      ],
      relatedIds: ["boon:wind-feather", "synergy:sky-dancer"],
    },
    {
      id: "skill:props",
      artKey: "props",
      title: "Dew Crystals, Drops & Arena Ranks",
      subtitle: localizeText("{p0} Explosive Crystals · S / A / B Grading", LOC, { p0: combatProps.length }),
      tag: "Arena Craft",
      accent: "#ffe48a",
      summary: "Detonate glowing Dew Crystals to blast nearby enemies, gather Sun Orbs & Dew Hearts from elites, and earn S-Rank grades for clean, swift clears.",
      tactics: "Lure armored crushers beside Dew Crystals before popping them; maintain 3+ kill streaks for faster movement and Light regeneration.",
      lore: "Every clean encounter leaves the terrace brighter than before.",
      stats: [
        { label: "Dew Crystals", value: `${combatProps.length}`, pct: 85, tone: "ember" },
        { label: "Top Grade", value: "RANK S", pct: 100, tone: "gold" },
      ],
      relatedIds: ["boon:streak-frenzy", "boon:prism-echo", "chronicle:prisms-and-beads"],
    },
  ];

  for (const s of skillEntries) {
    entries.push({
      ...s,
      category: "skills",
      kind: "skill",
      unlocked: true,
      searchText: buildSearchText([s.title, s.subtitle, s.summary, s.tactics, s.lore]),
    });
  }

  // === Vol. V: World (6 Gardens + 2 Outland + 4 Landmarks + 3 Waystones = 15) ===
  rooms.forEach((rm, idx) => {
    const meta = GARDEN_EN[idx] ?? GARDEN_EN[0];
    const roomName = tRoomName(idx, LOC);
    const roomPrisms = prisms.filter((p) => p.room === idx);
    const litPrisms = roomPrisms.filter((p) => save.lenses.includes(p.id)).length;
    const { canWarp, warpTarget } = codexGardenRule(save, idx, started);
    entries.push({
      id: `garden:${idx}`,
      category: "world",
      kind: "garden",
      artKey: `garden-${idx}`,
      title: `0${idx + 1} · ${roomName}`,
      subtitle: meta.sub,
      tag: localizeText("Garden {p0}", LOC, { p0: idx + 1 }),
      accent: "#8ee8d0",
      unlocked: true,
      owned: roomPrisms.length > 0 && litPrisms === roomPrisms.length,
      summary: meta.summary,
      tactics: localizeText("Dewlight Prisms lit here: {p0} / {p1}. Follow prism beams to spot hidden beads and safe landings.", LOC, { p0: litPrisms, p1: roomPrisms.length }),
      lore: meta.lore,
      stats: [
        { label: "Prisms", value: `${litPrisms}/${roomPrisms.length}`, pct: roomPrisms.length ? (litPrisms / roomPrisms.length) * 100 : 100, tone: "gold" },
        { label: "Act", value: localizeText("Act {p0}", LOC, { p0: rm.region + 1 }), pct: Math.min(100, (rm.region + 1) * 33), tone: "dew" },
      ],
      relatedIds: ["chronicle:six-gardens"],
      action: canWarp
        ? { kind: "warp", target: warpTarget, label: localizeText("Warp to {p0}", LOC, { p0: roomName }) }
        : undefined,
      searchText: buildSearchText([roomName, meta.sub, meta.summary, meta.lore]),
    });
  });

  // Outland B1 & B2
  const outlandRule = codexOutlandRule(save);
  entries.push(
    {
      id: "outland:b1",
      category: "world",
      kind: "garden",
      artKey: "outland-b1",
      title: `B1 · ${term("abyssal-outpost", LOC)}`,
      subtitle: "Subterranean Rift Upper Tier · Iron Bastion",
      tag: "Abyssal Outland",
      accent: "#e94fa8",
      unlocked: outlandRule.unlocked,
      owned: outlandRule.entered,
      summary:
        "Upper subterranean fortress carved beneath Shattered Mirror Bridge, garrisoned by Abyss-Iron Halberdiers, Rift Lantern Imps, and Light-Thief Arbalests.",
      tactics:
        "Shatter Light-Thief Forgemaster prisms first to strip enemy shields and trigger overload explosions.",
      lore: "Stolen dewlight flickers violet inside cold iron cages.",
      stats: [
        { label: "Depth", value: "B1 Tier", pct: 70, tone: "violet" },
        { label: "Status", value: save.outlandGateUnlocked ? "Entered" : "Sealed", pct: save.outlandGateUnlocked ? 100 : 20, tone: "ember" },
      ],
      relatedIds: ["outland:b2", "bgm:d1", "chronicle:abyssal-vanguard"],
      searchText: buildSearchText([term("abyssal-outpost", LOC), term("abyssal-outland", LOC), "b1"]),
    },
    {
      id: "outland:b2",
      category: "world",
      kind: "garden",
      artKey: "outland-b2",
      title: `B2 · ${term("abyssal-foundry", LOC)}`,
      subtitle: "Subterranean Rift Core · Forge Lord Morga's Anvil",
      tag: "Abyssal Outland",
      accent: "#ff6848",
      unlocked: outlandRule.unlocked,
      owned: outlandRule.sealed,
      summary:
        "Deep molten smelting chamber housing Foundry Flail Juggernauts and Forge Lord Morga himself.",
      tactics:
        "Watch molten floor jets and chain-flail shockwaves; defeating Morga awards the Abyssal Forge Seal.",
      lore: "Its anvil roar once rattled every tavern cup above ground.",
      stats: [
        { label: "Depth", value: "B2 Core", pct: 100, tone: "ember" },
        { label: "Forge Seal", value: save.outlandSeal ? "Secured" : "Unsealed", pct: save.outlandSeal ? 100 : 15, tone: "gold" },
      ],
      relatedIds: ["boss:morga", "bgm:d2", "bgm:db1", "chronicle:abyssal-vanguard"],
      searchText: buildSearchText([term("abyssal-foundry", LOC), term("boss-morga", LOC), "b2"]),
    },
  );

  // 4 Major Landmarks
  const townSpotsFound = TOWN_DISCOVERY_KEYS.filter((k) =>
    save.town?.discoveredSpots.includes(k),
  ).length;
  const skyGateRule = codexSkyGateOwned(save);
  const signetRule = codexSignetLandmarkRule(save);
  const duelRule = codexDuelLandmarkRule(save);
  entries.push(
    {
      id: "landmark:elven-sky-gate",
      category: "world",
      kind: "garden",
      artKey: "elven-sky-gate",
      title: localizeText("Sky-Gate · {p0} & Astrolabe Lift", LOC, { p0: term("elven-sky-gate", LOC) }),
      subtitle: "Windchime Canopy Summit · Sealed Celestial Ascent",
      tag: "Celestial Landmark",
      accent: "#aef6e2",
      unlocked: true,
      owned: skyGateRule.owned,
      summary:
        "Twin silver-marble guide pylons and a triple-ring Astrolabe Lift standing above Windchime Canopy, currently halted under the Celestial Seal Edict.",
      tactics:
        "Ride the starlight updraft between the twin pylons to reach y=160, meet Moon-Stag Serena, and acquire the sealed Moon Mirror.",
      lore: "Below the windchimes lies dew; above the windchimes lies the sky.",
      stats: [
        { label: "Moon Mirror", value: save.moonMirror ? "Held" : "Unclaimed", pct: save.moonMirror ? 100 : 20, tone: "dew" },
        { label: "Lift State", value: "Sealed", pct: 50, tone: "violet" },
      ],
      relatedIds: ["chronicle:elven-sky-gate", "chronicle:moon-princess-serena", "bgm:m1"],
      searchText: buildSearchText([term("elven-sky-gate", LOC), term("relic-moon-mirror", LOC), "astrolabe"]),
    },
    {
      id: "landmark:morning-mist-town",
      category: "world",
      kind: "garden",
      artKey: "morning-mist-town",
      title: localizeText("Frontier · {p0} & Four Sewer Exits", LOC, { p0: term("morning-mist-town", LOC) }),
      subtitle: "Sivi Northern Post Town · Five Districts & Underground Network",
      tag: "Frontier Town",
      accent: "#f4a460",
      unlocked: codexTownLandmarkUnlocked(save),
      owned: !!save.town?.discoveredSpots.includes("town-explorer-done"),
      summary:
        "Playable multi-story autumn town west of x=0 featuring four shops, rooftop canopy parkour, Archon Manor infiltration, and a four-exit drainage sewer.",
      tactics:
        "Keep steel sheathed in the street (double-click or hold LMB to draw). Explore all 6 districts including the Sewer for a 5 Bead Coin & +5 Renown bonus.",
      lore: "Push open the rusted iron gate and trade cold courtyard dew for crimson maples and hot venison stew.",
      stats: [
        { label: "Zones", value: `${townSpotsFound}/6`, pct: (townSpotsFound / 6) * 100, tone: "gold" },
        { label: "Shops", value: "4 Vendors", pct: 100, tone: "dew" },
      ],
      relatedIds: ["landmark:sivi-star-signet", "landmark:sivi-vanguard-duel", "bgm:t1", "chronicle:sivi-frontier-town"],
      searchText: buildSearchText([term("morning-mist-town", LOC), term("sivi", LOC), "sewer", "tavern", "manor"]),
    },
    {
      id: "landmark:sivi-star-signet",
      category: "world",
      kind: "garden",
      artKey: "sivi-star-signet",
      title: localizeText("Relic · {p0} & Dual-Side Intel", LOC, { p0: term("relic-sivi-star-signet", LOC) }),
      subtitle: "Renown Tiers · Four-Path Open Investigation",
      tag: "Town Relic",
      accent: "#ffe7a4",
      unlocked: signetRule.unlocked,
      owned: signetRule.owned,
      summary:
        "Earned upon reaching Northern Star Laureate renown (≥25). Grants +1 Max HP, 25% off street shops, free honey ale, and waived ★1 fines.",
      tactics:
        "Deliver dispatches to Archon Manor or Court Mage Vena, complete bounties, and defend the East Slope to raise Renown—or trade with Grayrat to embrace Shadow Notorious.",
      lore: "A blue-silver star pin respected at every watchpost from Mount Rafael to the Sivi Highroad.",
      stats: [
        { label: "Renown", value: `${save.town?.reputation ?? 0}`, pct: Math.max(0, Math.min(100, ((save.town?.reputation ?? 0) + 15) * 2.5)), tone: "gold" },
        { label: "Signet", value: hasSiviStarSignet(save) ? "Awarded" : "Unclaimed", pct: hasSiviStarSignet(save) ? 100 : 20, tone: "dew" },
      ],
      relatedIds: ["landmark:morning-mist-town", "chronicle:sivi-frontier-town"],
      searchText: buildSearchText([term("relic-sivi-star-signet", LOC), "renown", "laureate", "notorious"]),
    },
    {
      id: "landmark:sivi-vanguard-duel",
      category: "world",
      kind: "garden",
      artKey: "sivi-vanguard-duel",
      title: "Bout · Windwatch Cliff Duel & Frontier Martial Law",
      subtitle: "Roland 1v1 Duel · ★1–★3 Wanted Escalation & Zero-Softlock",
      tag: "Town Combat",
      accent: "#ff6b6b",
      unlocked: duelRule.unlocked,
      owned: duelRule.owned,
      summary:
        "Test your steel in an honorable 1v1 bout against Vanguard Greatsword Roland on Windwatch Cliff, or survive ★3 lockdown against Roland, Vena, and the Siege Ballista.",
      tactics:
        "Parry the Watchtower Siege Ballista's giant bolt to wreck it in one reflection, or slip into the sewer for 5s / slam the iron gate at x=0 to clear Wanted.",
      lore: "Even under curfew bells, Roland never refuses a clean blade on Windwatch Cliff.",
      stats: [
        { label: "Peak Wanted", value: `★${save.town?.wantedPeak ?? 0}`, pct: ((save.town?.wantedPeak ?? 0) / 3) * 100, tone: "ember" },
        { label: "Duel Won", value: save.town?.rolandDuelWon ? "Victory" : "Pending", pct: save.town?.rolandDuelWon ? 100 : 20, tone: "gold" },
      ],
      relatedIds: ["bgm:t4", "chronicle:sivi-wanted-chaos", "chronicle:sivi-heroes-dispatch"],
      searchText: buildSearchText(["windwatch cliff", "roland", "duel", "ballista", "wanted"]),
    },
  );

  // 3 Waystones
  const stoneNamesEn = ["Dewlight Waystone", "Refraction Waystone", "Overgrowth Waystone"];
  const stoneNotesEn = [
    "Raised beside Dewdrop Porch as the first lantern-post of the Old Gardener's terraces.",
    "Marks the optical midpoint where morning beams split across Shattered Mirror Bridge.",
    "Wrapped in living vines that answer the Wayfarer's call across the upper gardens.",
  ];
  names.forEach((_zhName, idx) => {
    const awake = save.stones.includes(idx);
    const title = stoneNamesEn[idx] ?? localizeText("Waystone {p0}", LOC, { p0: idx + 1 });
    entries.push({
      id: `monument:${idx}`,
      category: "world",
      kind: "monument",
      artKey: `monument-${idx}`,
      title: localizeText("Waystone · {p0}", LOC, { p0: tx(title) }),
      subtitle: awake ? "Awakened · Checkpoint Active" : "Slumbering Waystone",
      tag: "Courtyard Waystone",
      accent: "#ffe7a4",
      unlocked: true,
      owned: awake,
      summary: stoneNotesEn[idx] ?? "An ancient stone lantern marker left by the Old Gardener.",
      tactics: "Press F beside a Waystone to awaken its lantern, restore full HP, and set a safe respawn anchor.",
      lore: "Its carved runes warm at the touch of a lantern-blade.",
      stats: [
        { label: "State", value: awake ? "Awakened" : "Dormant", pct: awake ? 100 : 15, tone: "gold" },
      ],
      relatedIds: ["chronicle:old-gardener", `garden:${[0, 3, 5][idx] ?? 0}`],
      searchText: buildSearchText([title, stoneNotesEn[idx], "waystone"]),
    });
  });

  // === Vol. VI: Original Soundtrack (20 tracks) ===
  for (const id of Object.keys(BGM_TRACKS) as BgmTrackId[]) {
    const meta = TRACK_EN[id];
    const title = t(`bgm.title.${id}`, undefined, LOC);
    const playing = previewTrack === id;
    entries.push({
      id: `bgm:${id}`,
      category: "music",
      kind: "bgm",
      artKey: id,
      title,
      subtitle: meta.cue,
      tag: playing ? "Playing Now" : localizeText("{p0} BPM", LOC, { p0: meta.bpm }),
      accent: "#9ae4ff",
      unlocked: true,
      owned: playing,
      summary: meta.palette,
      tactics: localizeText("Triggers during: {p0}. Click the playback button above to audition this track directly inside the Compendium.", LOC, { p0: tx(meta.cue) }),
      lore: meta.lore,
      lyrics: meta.lyrics,
      stats: [
        { label: "Tempo", value: localizeText("{p0} BPM", LOC, { p0: meta.bpm }), pct: Math.min(100, (meta.bpm / 160) * 100), tone: "dew" },
        { label: "Playback", value: playing ? "Auditioning" : "Ready", pct: playing ? 100 : 40, tone: "gold" },
      ],
      relatedIds: id === "theme" ? ["chronicle:dewlight-gate"] : [],
      action: {
        kind: playing ? "stop-bgm" : "preview-bgm",
        target: id,
        label: playing ? "Stop Audition" : "Audition Track",
      },
      searchText: buildSearchText([title, meta.cue, meta.palette, meta.lore]),
    });
  }

  // === Vol. VII: Chronicles & Factions (25) ===
  for (const ch of CHRONICLE_SPECS_EN) {
    entries.push({
      id: `chronicle:${ch.id}`,
      category: "chronicles",
      kind: "chronicle",
      artKey: ch.artKey,
      title: ch.title,
      subtitle: ch.subtitle,
      tag: ch.tag,
      faction: ch.faction,
      accent: ch.accent,
      unlocked: true,
      summary: ch.summary,
      tactics: ch.fieldLeads,
      lore: ch.lore,
      chronicle: ch.chronicle,
      quote: ch.quote,
      stats: [
        { label: "Era", value: ch.era, pct: 85, tone: "gold" },
        { label: "Archive", value: ch.tag, pct: 90, tone: "violet" },
      ],
      relatedIds: [...ch.relatedIds],
      searchText: buildSearchText([
        ch.title,
        ch.subtitle,
        ch.tag,
        ch.faction,
        ch.era,
        ch.summary,
        ch.fieldLeads,
        ch.lore,
        ...ch.chronicle,
        ch.quote.text,
        ch.quote.source,
      ]),
    });
  }

  if (locale === "en-US") return entries;

  return entries.map((entry) => localizeCodexEntry(entry, locale));
}
