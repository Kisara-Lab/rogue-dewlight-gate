import type { BossId } from "./content/bosses.ts";
import { BOON_IDS, type BoonId } from "./boons.ts";
import type { TownPlane } from "./town/level.ts";

export type EncounterGrade = "S" | "A" | "B";

export type TownIntelStance = "none" | "honest" | "conceal" | "misdirect";

export type TownCloakDye = "default" | "crimson" | "sivi-blue" | "gold-dawn";
export type TownBladeDye = "default" | "frost-azure" | "amber-flame" | "moon-silver";

export interface TownSaveState {
  gateOpened: boolean;
  plane?: TownPlane;
  reputation: number;
  manholeOpened: boolean;
  sewerGrateOpened: boolean;
  discoveredSpots: string[];
  purchasedItems: string[];
  activeBounties: string[];
  completedBounties: string[];
  intelItems: string[];
  soldIntel: string[];
  talkedNpcs: string[];
  bellRung: boolean;
  roofChallengeDone: boolean;
  wantedPeak: number;
  rolandDuelWon: boolean;
  captainRepelled: boolean;
  bailoutCount: number;
  gateSlams: number;
  intelStance: TownIntelStance;
  cloakDye: TownCloakDye;
  bladeDye: TownBladeDye;
  pendingTemper: boolean;
  boonFuse: boolean;
  portableAleFlask: number;
  stolenLoot: string[];
  fencedLoot?: string[];
  bellRepairPass: boolean;
  tobyDrunk: boolean;
  cellarCleared: boolean;
  windowBroken: boolean;
  manorWindowBroken?: boolean;
  tavernWindowBroken?: boolean;
  eastSlopeDefended: boolean;
  westAssassinEncounters: number;
  westAssassinDefeated: boolean;
  westAssassinBestParries: number;
  assassinContractShard: boolean;
  outlandOrbShattered?: boolean;
}

export const defaultTownSave = (): TownSaveState => ({
  gateOpened: false,
  plane: "exterior",
  reputation: 0,
  manholeOpened: false,
  sewerGrateOpened: false,
  discoveredSpots: [],
  purchasedItems: [],
  activeBounties: [],
  completedBounties: [],
  intelItems: [],
  soldIntel: [],
  talkedNpcs: [],
  bellRung: false,
  roofChallengeDone: false,
  wantedPeak: 0,
  rolandDuelWon: false,
  captainRepelled: false,
  bailoutCount: 0,
  gateSlams: 0,
  intelStance: "none",
  cloakDye: "default",
  bladeDye: "default",
  pendingTemper: false,
  boonFuse: false,
  portableAleFlask: 0,
  stolenLoot: [],
  fencedLoot: [],
  bellRepairPass: false,
  tobyDrunk: false,
  cellarCleared: false,
  windowBroken: false,
  manorWindowBroken: false,
  tavernWindowBroken: false,
  eastSlopeDefended: false,
  westAssassinEncounters: 0,
  westAssassinDefeated: false,
  westAssassinBestParries: 0,
  assassinContractShard: false,
  outlandOrbShattered: false,
});

export interface Save {
  difficulty?: "normal" | "challenge";
  skillTutorial?: boolean;
  version: 2;
  checkpoint: number;
  beads: string[];
  stones: number[];
  logs: string[];
  elapsed: number;
  lenses: string[];
  angles: Record<string, number>;
  trials: string[];
  position: { x: number; y: number } | null;
  /** Safe respawn point left by the last guardian. */
  checkpointAt: { x: number; y: number } | null;
  /** Act bosses the player has already put to rest. */
  clearedBosses: BossId[];
  /** Selected Rogue boons for this run. */
  boons: BoonId[];
  /** Defeat counts per creature, elite, or boss id. */
  bestiary: Record<string, number>;
  /** Best rank achieved in each encounter arena. */
  bestGrades: Record<string, EncounterGrade>;
  /** Cleared encounter arena ids persisted across reloads. */
  clearedEncounters?: string[];
  /** Hidden Outland rift gate torn open at Shattered Mirror Bridge. */
  outlandGateUnlocked?: boolean;
  /** Outland relic seal granted upon defeating Forge Lord Morga. */
  outlandSeal?: boolean;
  /** One-time cutscene seen: Moon Princess Serena's Lunar-Stag encounter at Elven Sky-Gate. */
  moonDeerMet?: boolean;
  /** Locked key relic bestowed by Serena: Moon Mirror shard for future Elven Sky-Gate ascent. */
  moonMirror?: boolean;
  /** Spendable bead coin balance (migrates from beads.length on legacy saves; spending does not mutate beads[]). */
  beadCoins?: number;
  /** First-clear boss/encounter boon offer seeds preserved across refresh before the user chooses. */
  pendingBoonSeeds?: number[];
  /** Monotonic revision counter to prevent stale background tabs from clobbering newer saves. */
  revision?: number;
  /** Surface garden room indices (0..5) actually visited by the player. */
  visitedRooms?: number[];
  /** True once the player has physically crossed into the Abyssal Outland (x >= 40000). */
  outlandVisited?: boolean;
  /** True when the player explicitly skipped the Room 0 practice phantom drill. */
  trainingSkipped?: boolean;
  /** Explicitly enabled again after earning the tutorial completion mark. */
  trainingReopened?: boolean;
  /** Persistent state for the Sivi North Frontier town west of the Gate (x < 0). */
  town?: TownSaveState;
}
export const fresh = (): Save => ({
  version: 2,
  difficulty: "normal",
  skillTutorial: false,
  trainingSkipped: false,
  trainingReopened: false,
  checkpoint: 0,
  beads: [],
  stones: [],
  logs: ["你穿过 GATE，来到晨露尚未散去的庭院。"],
  elapsed: 0,
  lenses: [],
  angles: {},
  trials: [],
  position: null,
  checkpointAt: null,
  clearedBosses: [],
  boons: [],
  bestiary: {},
  bestGrades: {},
  clearedEncounters: [],
  visitedRooms: [0],
  outlandGateUnlocked: false,
  outlandVisited: false,
  outlandSeal: false,
  moonDeerMet: false,
  moonMirror: false,
  beadCoins: 0,
  pendingBoonSeeds: [],
  revision: 0,
  town: defaultTownSave(),
});
export const KEY = "dewlight.save.v2";
const GRADE_ORDER: Record<EncounterGrade, number> = { S: 3, A: 2, B: 1 };
export function parseSave(raw: string | null): Save | null {
  try {
    const s = JSON.parse(raw || "null");
    if (
      !s ||
      s.version !== 2 ||
      !Number.isInteger(s.checkpoint) ||
      s.checkpoint < 0 ||
      s.checkpoint > 3 ||
      !Array.isArray(s.beads) ||
      !s.beads.every((x: unknown) => typeof x === "string") ||
      !Array.isArray(s.stones) ||
      !s.stones.every(
        (x: unknown) => Number.isInteger(x) && Number(x) >= 0 && Number(x) < 3,
      ) ||
      !Array.isArray(s.logs) ||
      (s.trials !== undefined &&
        (!Array.isArray(s.trials) ||
          !s.trials.every(
            (x: unknown) =>
              typeof x === "string" && /^(rise|turn|seal)-[0-5]$/.test(x),
          ))) ||
      (s.lenses !== undefined &&
        (!Array.isArray(s.lenses) ||
          !s.lenses.every(
            (x: unknown) =>
              typeof x === "string" && /^lens-[0-5]-[0-3]$/.test(x),
          ))) ||
      (s.clearedBosses !== undefined &&
        (!Array.isArray(s.clearedBosses) ||
          !s.clearedBosses.every(
            (x: unknown) =>
              typeof x === "string" &&
              ["dew-crown", "twin", "mirror", "final"].includes(x),
          ))) ||
      (s.boons !== undefined &&
        (!Array.isArray(s.boons) ||
          !s.boons.every(
            (x: unknown) =>
              typeof x === "string" && BOON_IDS.includes(x as BoonId),
          ))) ||
      (s.bestiary !== undefined &&
        (typeof s.bestiary !== "object" ||
          s.bestiary === null ||
          Array.isArray(s.bestiary))) ||
      (s.bestGrades !== undefined &&
        (typeof s.bestGrades !== "object" ||
          s.bestGrades === null ||
          Array.isArray(s.bestGrades) ||
          !Object.values(s.bestGrades).every(
            (v: unknown) => v === "S" || v === "A" || v === "B",
          ))) ||
      (s.checkpointAt !== undefined &&
        s.checkpointAt !== null &&
        (typeof s.checkpointAt !== "object" ||
          !Number.isFinite(s.checkpointAt.x) ||
          !Number.isFinite(s.checkpointAt.y))) ||
      !s.logs.every((x: unknown) => typeof x === "string") ||
      !Number.isFinite(s.elapsed) ||
      s.elapsed < 0
    )
      return null;
    const legacyBosses: BossId[] = [];
    if (s.beads.includes("boss-dew-crown") || s.stones.includes(0))
      legacyBosses.push("dew-crown");
    if (s.stones.includes(1)) legacyBosses.push("twin");
    if (s.stones.includes(2)) legacyBosses.push("mirror");
    const uniqueBeads = [...new Set<string>(s.beads)];
    const rawTown =
      s.town && typeof s.town === "object" && !Array.isArray(s.town)
        ? (s.town as Record<string, unknown>)
        : null;
    const strList = (val: unknown): string[] =>
      Array.isArray(val)
        ? [...new Set<string>(val.filter((v): v is string => typeof v === "string"))]
        : [];
    const hasSplitWindowFlags =
      rawTown?.manorWindowBroken !== undefined ||
      rawTown?.tavernWindowBroken !== undefined;
    const manorWindowBroken =
      rawTown?.manorWindowBroken === true ||
      (!hasSplitWindowFlags && rawTown?.windowBroken === true);
    const tavernWindowBroken = rawTown?.tavernWindowBroken === true;
    const town: TownSaveState = {
      gateOpened: rawTown?.gateOpened === true,
      plane:
        rawTown?.plane === "exterior" ||
        rawTown?.plane === "tavern" ||
        rawTown?.plane === "manor" ||
        rawTown?.plane === "sewer"
          ? rawTown.plane
          : "exterior",
      reputation:
        typeof rawTown?.reputation === "number" && Number.isFinite(rawTown.reputation)
          ? Math.round(rawTown.reputation)
          : 0,
      manholeOpened: rawTown?.manholeOpened === true,
      sewerGrateOpened: rawTown?.sewerGrateOpened === true,
      discoveredSpots: strList(rawTown?.discoveredSpots),
      purchasedItems: strList(rawTown?.purchasedItems),
      activeBounties: strList(rawTown?.activeBounties),
      completedBounties: strList(rawTown?.completedBounties),
      intelItems: strList(rawTown?.intelItems),
      soldIntel: strList(rawTown?.soldIntel),
      talkedNpcs: strList(rawTown?.talkedNpcs),
      bellRung: rawTown?.bellRung === true,
      roofChallengeDone: rawTown?.roofChallengeDone === true,
      wantedPeak:
        typeof rawTown?.wantedPeak === "number" && Number.isFinite(rawTown.wantedPeak)
          ? Math.max(0, Math.min(3, Math.floor(rawTown.wantedPeak)))
          : 0,
      rolandDuelWon: rawTown?.rolandDuelWon === true,
      captainRepelled: rawTown?.captainRepelled === true,
      bailoutCount:
        typeof rawTown?.bailoutCount === "number" && Number.isFinite(rawTown.bailoutCount)
          ? Math.max(0, Math.floor(rawTown.bailoutCount))
          : 0,
      gateSlams:
        typeof rawTown?.gateSlams === "number" && Number.isFinite(rawTown.gateSlams)
          ? Math.max(0, Math.floor(rawTown.gateSlams))
          : 0,
      intelStance:
        rawTown?.intelStance === "honest" ||
        rawTown?.intelStance === "conceal" ||
        rawTown?.intelStance === "misdirect"
          ? rawTown.intelStance
          : "none",
      cloakDye:
        rawTown?.cloakDye === "crimson" ||
        rawTown?.cloakDye === "sivi-blue" ||
        rawTown?.cloakDye === "gold-dawn"
          ? rawTown.cloakDye
          : "default",
      bladeDye:
        rawTown?.bladeDye === "frost-azure" ||
        rawTown?.bladeDye === "amber-flame" ||
        rawTown?.bladeDye === "moon-silver"
          ? rawTown.bladeDye
          : "default",
      pendingTemper: rawTown?.pendingTemper === true,
      boonFuse: rawTown?.boonFuse === true,
      portableAleFlask:
        typeof rawTown?.portableAleFlask === "number" &&
        Number.isFinite(rawTown.portableAleFlask)
          ? Math.max(0, Math.min(2, Math.floor(rawTown.portableAleFlask)))
          : 0,
      stolenLoot: strList(rawTown?.stolenLoot),
      fencedLoot: strList(rawTown?.fencedLoot),
      bellRepairPass: rawTown?.bellRepairPass === true,
      tobyDrunk: rawTown?.tobyDrunk === true,
      cellarCleared: rawTown?.cellarCleared === true,
      windowBroken:
        rawTown?.windowBroken === true ||
        manorWindowBroken ||
        tavernWindowBroken,
      manorWindowBroken,
      tavernWindowBroken,
      eastSlopeDefended: rawTown?.eastSlopeDefended === true,
      westAssassinEncounters:
        typeof rawTown?.westAssassinEncounters === "number" &&
        Number.isFinite(rawTown.westAssassinEncounters)
          ? Math.max(0, Math.floor(rawTown.westAssassinEncounters))
          : 0,
      westAssassinDefeated: rawTown?.westAssassinDefeated === true,
      westAssassinBestParries:
        typeof rawTown?.westAssassinBestParries === "number" &&
        Number.isFinite(rawTown.westAssassinBestParries)
          ? Math.max(0, Math.min(20, Math.floor(rawTown.westAssassinBestParries)))
          : 0,
      assassinContractShard: rawTown?.assassinContractShard === true,
      outlandOrbShattered: rawTown?.outlandOrbShattered === true,
    };
    const legacyLenses = [...new Set<string>(s.lenses ?? [])];
    const inferredVisited = new Set<number>([0]);
    if (
      s.position &&
      typeof s.position === "object" &&
      Number.isFinite(s.position.x) &&
      s.position.x >= 0 &&
      s.position.x < 36000
    ) {
      inferredVisited.add(Math.min(5, Math.max(0, Math.floor(s.position.x / 6000))));
    }
    for (const lid of legacyLenses) {
      const m = /^lens-([0-5])-[0-3]$/.exec(lid);
      if (m) inferredVisited.add(Number(m[1]));
    }
    const visitedRooms = Array.isArray(s.visitedRooms)
      ? [
          ...new Set<number>(
            s.visitedRooms.filter(
              (r: unknown): r is number =>
                typeof r === "number" && Number.isInteger(r) && r >= 0 && r <= 5,
            ),
          ),
        ]
      : [...inferredVisited];
    return {
      ...s,
      difficulty: s.difficulty === "challenge" ? "challenge" : "normal",
      skillTutorial: s.skillTutorial === true,
      trainingSkipped: s.trainingSkipped === true,
      trainingReopened: s.trainingReopened === true,
      stones: [...new Set<number>(s.stones)],
      beads: uniqueBeads,
      lenses: legacyLenses,
      trials: [...new Set<string>(s.trials ?? [])],
      clearedBosses: [
        ...new Set<BossId>(
          (Array.isArray(s.clearedBosses)
            ? s.clearedBosses
            : legacyBosses
          ).filter((id: string): id is BossId =>
            ["dew-crown", "twin", "mirror", "final"].includes(id),
          ),
        ),
      ],
      boons: [
        ...new Set<BoonId>(
          (Array.isArray(s.boons) ? s.boons : []).filter(
            (id: string): id is BoonId => BOON_IDS.includes(id as BoonId),
          ),
        ),
      ],
      bestiary:
        s.bestiary &&
        typeof s.bestiary === "object" &&
        !Array.isArray(s.bestiary)
          ? Object.fromEntries(
              Object.entries(s.bestiary)
                .filter(
                  ([, v]) =>
                    typeof v === "number" && Number.isFinite(v) && v > 0,
                )
                .map(([k, v]) => [k, Math.floor(Number(v))]),
            )
          : {},
      bestGrades:
        s.bestGrades &&
        typeof s.bestGrades === "object" &&
        !Array.isArray(s.bestGrades)
          ? Object.fromEntries(
              Object.entries(s.bestGrades).filter(
                ([, v]) => v === "S" || v === "A" || v === "B",
              ) as [string, EncounterGrade][],
            )
          : {},
      clearedEncounters: [
        ...new Set<string>([
          ...(Array.isArray(s.clearedEncounters)
            ? s.clearedEncounters.filter(
                (id: unknown): id is string => typeof id === "string",
              )
            : []),
          ...(s.bestGrades &&
          typeof s.bestGrades === "object" &&
          !Array.isArray(s.bestGrades)
            ? Object.entries(s.bestGrades)
                .filter(([, v]) => v === "S" || v === "A" || v === "B")
                .map(([id]) => id)
            : []),
        ]),
      ],
      position:
        s.position &&
        typeof s.position === "object" &&
        Number.isFinite(s.position.x) &&
        Number.isFinite(s.position.y)
          ? { x: s.position.x, y: s.position.y }
          : null,
      checkpointAt:
        s.checkpointAt &&
        typeof s.checkpointAt === "object" &&
        Number.isFinite(s.checkpointAt.x) &&
        Number.isFinite(s.checkpointAt.y)
          ? { x: s.checkpointAt.x, y: s.checkpointAt.y }
          : null,
      angles:
        s.angles && typeof s.angles === "object" && !Array.isArray(s.angles)
          ? Object.fromEntries(
              Object.entries(s.angles).filter(
                ([key, value]) =>
                  /^lens-[0-5]-[0-3]$/.test(key) &&
                  Number.isInteger(value) &&
                  Number(value) >= 0 &&
                  Number(value) < 4,
              ),
            )
          : {},
      outlandGateUnlocked: s.outlandGateUnlocked === true,
      outlandVisited: s.outlandVisited === true,
      outlandSeal: s.outlandSeal === true,
      moonDeerMet: s.moonDeerMet === true,
      moonMirror: s.moonMirror === true,
      beadCoins:
        typeof s.beadCoins === "number" &&
        Number.isFinite(s.beadCoins) &&
        s.beadCoins >= 0
          ? Math.floor(s.beadCoins)
          : uniqueBeads.length,
      pendingBoonSeeds: Array.isArray(s.pendingBoonSeeds)
        ? s.pendingBoonSeeds
            .filter((n: unknown): n is number => typeof n === "number" && Number.isFinite(n))
            .map((n: number) => Math.trunc(n))
        : [],
      revision:
        typeof s.revision === "number" &&
        Number.isFinite(s.revision) &&
        s.revision >= 0
          ? Math.floor(s.revision)
          : 0,
      visitedRooms,
      town,
    };
  } catch {
    return null;
  }
}

/**
 * Returns true when an incoming save snapshot is at least as recent as the save
 * currently stored on disk/localStorage, preventing stale background tabs from
 * overwriting newer progress during visibility/unload persistence.
 */
export function canWriteSaveRevision(
  incoming: Pick<Save, "revision">,
  diskRaw: string | null,
): boolean {
  const disk = parseSave(diskRaw);
  if (!disk) return true;
  return (incoming.revision ?? 0) >= (disk.revision ?? 0);
}

/** Call after the stale-save check. A failed write must not advance the live revision. */
export function writeSaveSnapshot(
  save: Save,
  diskRaw: string | null,
  write: (raw: string) => void,
) {
  const disk = parseSave(diskRaw);
  const revision = Math.max(save.revision ?? 0, disk?.revision ?? 0) + 1;
  write(JSON.stringify({ ...save, revision }));
  save.revision = revision;
}

export function collect(s: Save, id: string): boolean {
  if (s.beads.includes(id)) return false;
  const baseCoins =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? s.beadCoins
      : s.beads.length;
  s.beads.push(id);
  s.beadCoins = Math.max(0, Math.floor(baseCoins) + 1);
  return true;
}
export function spendBeadCoins(s: Save, cost: number): boolean {
  if (!Number.isFinite(cost) || cost < 0) return false;
  const current =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? Math.floor(s.beadCoins)
      : s.beads.length;
  const price = Math.floor(cost);
  if (current < price) return false;
  s.beadCoins = current - price;
  return true;
}
export function grantBeadCoins(s: Save, amount: number): number {
  const delta = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  const current =
    typeof s.beadCoins === "number" && Number.isFinite(s.beadCoins)
      ? Math.floor(s.beadCoins)
      : s.beads.length;
  s.beadCoins = current + delta;
  return s.beadCoins;
}
export function recordBestiary(s: Save, key: string): number {
  const next = (s.bestiary[key] ?? 0) + 1;
  s.bestiary[key] = next;
  return next;
}
export function recordGrade(
  s: Save,
  arenaId: string,
  grade: EncounterGrade,
): boolean {
  const prev = s.bestGrades[arenaId];
  if (prev && GRADE_ORDER[prev] >= GRADE_ORDER[grade]) return false;
  s.bestGrades[arenaId] = grade;
  return true;
}
export const names = ["晨露碑", "折光碑", "蔓生碑"];
export const stories = [
  "愿你记得，微小的露珠也能托住整个清晨。",
  "光会在破碎的地方转弯，而旅程仍会继续。",
  "生长并不总要向上，也可以是朝彼此伸出枝条。",
];
export const formatTime = (ms: number) =>
  `${Math.floor(ms / 60000)
    .toString()
    .padStart(2, "0")}:${Math.floor((ms / 1000) % 60)
    .toString()
    .padStart(2, "0")}`;
