import { t } from "../i18n/index.ts";
import type { Save } from "../state.ts";
import type { SfxKind } from "../sfx.ts";
import { ensureTownState, grantTownIntel } from "./economy.ts";
import {
  findNearbyScrySpot,
  TOWN_SCRY_SPOTS,
  TOWN_SECOND_Y,
  type TownPlane,
  type TownScrySpot,
} from "./level.ts";
import { hasSiviStarSignet, townReputationTier } from "./reputation.ts";

export type ClerkStatus = "dozing" | "alert" | "bound" | "lured";

export interface TownStealthState {
  clerkState: ClerkStatus;
  suspicion: number;
  bellLuredUntil: number;
  clerkBoundUntil: number;
  scrySpotId: string | null;
  scryProgress: number;
  scryBeamActive: boolean;
  scryTargetX: number;
  scryTargetY: number;
  missingMirrorNotifiedAt: number;
  glassBreakAt: number;
  glassBreakX: number;
  glassBreakY: number;
}

export type StealthEvent =
  | { type: "sfx"; sfx: SfxKind }
  | { type: "toast"; message: string }
  | { type: "suspicionAlarm" }
  | {
      type: "windowShatter";
      building: "manor" | "tavern";
      windowX: number;
      targetPlane: TownPlane;
      x: number;
      y: number;
    }
  | { type: "scryComplete"; spot: TownScrySpot; intelAdded: boolean }
  | { type: "missingMirrorHint"; spot: TownScrySpot };

export function createTownStealthState(): TownStealthState {
  return {
    clerkState: "dozing",
    suspicion: 0,
    bellLuredUntil: -999,
    clerkBoundUntil: -999,
    scrySpotId: null,
    scryProgress: 0,
    scryBeamActive: false,
    scryTargetX: 0,
    scryTargetY: 0,
    missingMirrorNotifiedAt: -999,
    glassBreakAt: -999,
    glassBreakX: 0,
    glassBreakY: 0,
  };
}

export function triggerBellLure(state: TownStealthState, now: number): void {
  state.bellLuredUntil = now + 22;
  state.clerkState = "lured";
  state.suspicion = 0;
}

export function bindClerkThroughWindow(
  state: TownStealthState,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  now: number,
): boolean {
  const nearManorWindow =
    Math.abs(heroY - TOWN_SECOND_Y) <= 130 &&
    ((plane === "exterior" && heroX >= -3820 && heroX <= -3540) ||
      (plane === "manor" && heroX >= -4150 && heroX <= -3640));
  if (!nearManorWindow) return false;
  state.clerkBoundUntil = now + 10;
  state.clerkState = "bound";
  state.suspicion = Math.max(0, state.suspicion - 25);
  return true;
}

export function tryDashBreakWindow(
  state: TownStealthState,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  now: number,
  save: Save,
): StealthEvent | null {
  if (now - state.glassBreakAt < 0.45) return null;
  if (Math.abs(heroY - TOWN_SECOND_Y) > 68) return null;
  if (
    (plane === "exterior" && Math.abs(heroX - -3640) <= 58) ||
    (plane === "manor" && Math.abs(heroX - -3710) <= 58)
  ) {
    const town = ensureTownState(save);
    town.manorWindowBroken = true;
    town.windowBroken = true;
    state.glassBreakAt = now;
    state.glassBreakX = -3665;
    state.glassBreakY = TOWN_SECOND_Y - 36;
    const targetPlane: TownPlane = plane === "exterior" ? "manor" : "exterior";
    return {
      type: "windowShatter",
      building: "manor",
      windowX: -3665,
      targetPlane,
      x: targetPlane === "manor" ? -3735 : -3640,
      y: TOWN_SECOND_Y,
    };
  }
  if (
    (plane === "exterior" && Math.abs(heroX - -2590) <= 58) ||
    (plane === "tavern" && Math.abs(heroX - -2625) <= 58)
  ) {
    const town = ensureTownState(save);
    town.tavernWindowBroken = true;
    town.windowBroken = true;
    state.glassBreakAt = now;
    state.glassBreakX = -2590;
    state.glassBreakY = TOWN_SECOND_Y - 36;
    const targetPlane: TownPlane = plane === "exterior" ? "tavern" : "exterior";
    return {
      type: "windowShatter",
      building: "tavern",
      windowX: -2590,
      targetPlane,
      x: targetPlane === "tavern" ? -2645 : -2590,
      y: TOWN_SECOND_Y,
    };
  }
  return null;
}

export function stepTownStealth(
  state: TownStealthState,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  save: Save,
  wantedLevel: number,
): StealthEvent[] {
  const events: StealthEvent[] = [];

  if (now < state.bellLuredUntil) {
    state.clerkState = "lured";
  } else if (now < state.clerkBoundUntil) {
    state.clerkState = "bound";
  } else {
    // Alternates cleanly every 6 seconds between dozing and alert patrol
    state.clerkState = Math.floor(now / 6) % 2 === 0 ? "dozing" : "alert";
  }

  const town = save.town;
  const immune =
    !!town?.bellRepairPass ||
    hasSiviStarSignet(save) ||
    townReputationTier(town?.reputation ?? 0) === "trusted" ||
    wantedLevel >= 2;
  const notorious = townReputationTier(town?.reputation ?? 0) === "notorious";

  if (!immune && plane === "manor") {
    const inSecondFloorExposed =
      yCloseToFloor(heroY, TOWN_SECOND_Y) &&
      state.clerkState === "alert" &&
      Math.abs(heroX - -3930) < 340;
    const notoriousFrontDoor =
      notorious &&
      !isClerkPacifiedForStealth(state) &&
      heroY <= TOWN_SECOND_Y + 230 &&
      heroX >= -4420;

    if (inSecondFloorExposed || notoriousFrontDoor) {
      const rate = notoriousFrontDoor ? 34 : 24;
      state.suspicion = Math.min(100, state.suspicion + rate * dt);
      if (state.suspicion >= 100) {
        state.suspicion = 0;
        events.push(
          { type: "sfx", sfx: "bossWarn" },
          { type: "suspicionAlarm" },
          {
            type: "toast",
            message: t("town.stealth.alarm"),
          },
        );
      }
      return events;
    }
  }

  state.suspicion = Math.max(0, state.suspicion - 18 * dt);
  return events;
}

function yCloseToFloor(heroY: number, floorY: number): boolean {
  return Math.abs(heroY - floorY) <= 85;
}

export function stepClocktowerScry(
  state: TownStealthState,
  dt: number,
  now: number,
  heroX: number,
  heroY: number,
  plane: TownPlane,
  channelingInput: boolean,
  save: Save,
): StealthEvent | null {
  const belfry = TOWN_SCRY_SPOTS.find((s) => s.id === "clocktower-overlook");
  const spot =
    belfry &&
    plane === belfry.plane &&
    Math.hypot(heroX - belfry.x, heroY - belfry.y) <= (belfry.radius ?? 96)
      ? belfry
      : findNearbyScrySpot(heroX, heroY, plane);

  if (!spot || !channelingInput) {
    state.scryBeamActive = false;
    state.scryProgress = Math.max(0, state.scryProgress - dt * 1.4);
    if (state.scryProgress === 0) state.scrySpotId = null;
    return null;
  }

  if (!save.moonMirror) {
    state.scryBeamActive = true;
    state.scryTargetX = spot.targetX;
    state.scryTargetY = spot.targetY;
    if (now - state.missingMirrorNotifiedAt >= 4.0) {
      state.missingMirrorNotifiedAt = now;
      return { type: "missingMirrorHint", spot };
    }
    return null;
  }

  if (state.scrySpotId !== null && state.scrySpotId !== spot.id) {
    state.scryProgress = 0;
  }
  state.scrySpotId = spot.id;
  state.scryBeamActive = true;
  state.scryTargetX = spot.targetX;
  state.scryTargetY = spot.targetY;
  const speed = save.town?.purchasedItems.includes("arcane-lens-polish")
    ? 1.1
    : 0.78;
  state.scryProgress = Math.min(1, state.scryProgress + dt * speed);
  if (state.scryProgress >= 1) {
    state.scryProgress = 0;
    state.scryBeamActive = false;
    state.scrySpotId = null;
    const intelAdded = grantTownIntel(save, spot.intelId);
    return { type: "scryComplete", spot, intelAdded };
  }
  return null;
}

export function isClerkPacifiedForStealth(state: TownStealthState): boolean {
  return (
    state.clerkState === "dozing" ||
    state.clerkState === "bound" ||
    state.clerkState === "lured"
  );
}
