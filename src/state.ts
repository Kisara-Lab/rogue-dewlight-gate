import type { BossId } from "./content/bosses.ts";
import { BOON_IDS, type BoonId } from "./boons.ts";

export type EncounterGrade = "S" | "A" | "B";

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
  /** Hidden Outland rift gate torn open at Shattered Mirror Bridge. */
  outlandGateUnlocked?: boolean;
  /** Outland relic seal granted upon defeating Forge Lord Morga. */
  outlandSeal?: boolean;
  /** One-time cutscene seen: Moon Princess Serena's Lunar-Stag encounter at Elven Sky-Gate. */
  moonDeerMet?: boolean;
  /** Locked key relic bestowed by Serena: Moon Mirror shard for future Elven Sky-Gate ascent. */
  moonMirror?: boolean;
}
export const fresh = (): Save => ({
  version: 2,
  difficulty: "normal",
  skillTutorial: false,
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
  outlandGateUnlocked: false,
  outlandSeal: false,
  moonDeerMet: false,
  moonMirror: false,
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
          Array.isArray(s.bestiary) ||
          !Object.values(s.bestiary).every(
            (v: unknown) => Number.isInteger(v) && Number(v) >= 0,
          ))) ||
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
    return {
      ...s,
      difficulty: s.difficulty === "challenge" ? "challenge" : "normal",
      skillTutorial: s.skillTutorial === true,
      stones: [...new Set<number>(s.stones)],
      beads: [...new Set<string>(s.beads)],
      lenses: [...new Set<string>(s.lenses ?? [])],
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
              Object.entries(s.bestiary).map(([k, v]) => [k, Number(v)]),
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
      outlandSeal: s.outlandSeal === true,
      moonDeerMet: s.moonDeerMet === true,
      moonMirror: s.moonMirror === true,
    };
  } catch {
    return null;
  }
}
export function collect(s: Save, id: string): boolean {
  if (s.beads.includes(id)) return false;
  s.beads.push(id);
  return true;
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
