import { t } from "../i18n/index.ts";
import { TOWN_NPC_PLACEMENTS, type TownPlane } from "./level.ts";

export type NpcEtiquetteReaction = "calm" | "retreat" | "alert";

export interface TownEtiquetteState {
  swordDrawn: boolean;
  lastLeftClickAt: number;
  leftHeldSec: number;
  drawnAt: number;
  sheathNoticeShown: boolean;
  drawNoticeAt: number;
}

export function createTownEtiquetteState(): TownEtiquetteState {
  return {
    swordDrawn: false,
    lastLeftClickAt: -999,
    leftHeldSec: 0,
    drawnAt: -999,
    sheathNoticeShown: false,
    drawNoticeAt: -999,
  };
}

export function syncEtiquetteOnLocation(
  state: TownEtiquetteState,
  inTown: boolean,
  plane: TownPlane,
  wantedLevel: number,
  duelActive: boolean,
  cellarActive: boolean,
): { autoSheathed: boolean } {
  if (!inTown) {
    state.sheathNoticeShown = false;
    state.swordDrawn = false;
    state.leftHeldSec = 0;
    return { autoSheathed: false };
  }
  if (wantedLevel > 0 || duelActive || (plane === "sewer" && cellarActive)) {
    state.swordDrawn = true;
    return { autoSheathed: false };
  }
  if (!state.sheathNoticeShown && plane === "exterior" && !state.swordDrawn) {
    state.sheathNoticeShown = true;
    return { autoSheathed: true };
  }
  return { autoSheathed: false };
}

export function handleTownLeftClickDown(
  state: TownEtiquetteState,
  now: number,
): { allowAttack: boolean; justDrew: boolean; nudgeToast?: string } {
  if (state.swordDrawn) {
    state.lastLeftClickAt = now;
    return { allowAttack: true, justDrew: false };
  }
  const delta = now - state.lastLeftClickAt;
  state.lastLeftClickAt = now;
  if (delta >= 0 && delta <= 0.36) {
    state.swordDrawn = true;
    state.drawnAt = now;
    state.drawNoticeAt = now;
    return {
      allowAttack: false,
      justDrew: true,
      nudgeToast: t("town.etiquette.doubleDraw"),
    };
  }
  const canToast = now - state.drawNoticeAt >= 4.5;
  if (canToast) state.drawNoticeAt = now;
  return {
    allowAttack: false,
    justDrew: false,
    nudgeToast: canToast ? t("town.etiquette.walkHint") : undefined,
  };
}

export function handleTownLeftHold(
  state: TownEtiquetteState,
  dt: number,
  holdingLeft: boolean,
  now: number,
): { justDrew: boolean; toast?: string } {
  if (state.swordDrawn) {
    state.leftHeldSec = 0;
    return { justDrew: false };
  }
  if (!holdingLeft) {
    state.leftHeldSec = 0;
    return { justDrew: false };
  }
  state.leftHeldSec += dt;
  if (state.leftHeldSec >= 0.38) {
    state.swordDrawn = true;
    state.leftHeldSec = 0;
    state.drawnAt = now;
    state.drawNoticeAt = now;
    return {
      justDrew: true,
      toast: t("town.etiquette.holdDraw"),
    };
  }
  return { justDrew: false };
}

export function forceDrawSword(state: TownEtiquetteState, now: number): void {
  state.swordDrawn = true;
  state.drawnAt = now;
}

export function sheathSword(state: TownEtiquetteState): void {
  state.swordDrawn = false;
  state.leftHeldSec = 0;
}

export function stepEtiquette(
  state: TownEtiquetteState,
  now: number,
  lastAttackAt: number,
  wantedLevel: number,
  duelActive: boolean,
  slowWalk: boolean,
  combatPresent = false,
): { sheathedNow: boolean } {
  if (!state.swordDrawn || wantedLevel > 0 || duelActive || combatPresent) {
    return { sheathedNow: false };
  }
  const idleFor = now - Math.max(state.drawnAt, lastAttackAt);
  if ((slowWalk && idleFor >= 1.2) || idleFor >= 8.0) {
    state.swordDrawn = false;
    return { sheathedNow: true };
  }
  return { sheathedNow: false };
}

export function getNpcEtiquetteReaction(
  npcId: string,
  npcX: number,
  heroX: number,
  state: TownEtiquetteState,
  wantedLevel: number,
): NpcEtiquetteReaction {
  if (!state.swordDrawn && wantedLevel === 0) return "calm";
  if (Math.abs(npcX - heroX) > 360 && wantedLevel === 0) return "calm";
  const placement = TOWN_NPC_PLACEMENTS.find((n) => n.id === npcId);
  if (!placement) return "calm";
  if (
    placement.kind === "sivi-guard" ||
    placement.kind === "sivi-archer" ||
    placement.kind === "sivi-captain" ||
    placement.kind === "sivi-mage" ||
    placement.kind === "sivi-scout"
  ) {
    return "alert";
  }
  return "retreat";
}
