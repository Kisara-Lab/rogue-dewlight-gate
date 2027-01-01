import { buildMoonDeerScript, MOON_DEER_LOG_ENTRY } from "../content/moon-deer-cutscene.ts";
import {
  advanceDialogue,
  createDialogueState,
  currentDialogueNode,
  dialogueRate,
  isLineFullyRevealed,
  selectDialogueChoice,
  skipDialogue,
  stepDialogueTyping,
  type DialogueCue,
} from "../dialogue.ts";
import { ELVEN_SKY_GATE } from "../elven-gate.ts";
import { encodeLog, getLocale, t } from "../i18n/index.ts";
import { app, persist, render, syncBgm, toast, type AppSceneRef } from "./app-state.ts";

export function choosePrincessOption(choice: "apologize" | "provoke") {
  if (!app.princessChoice) return;
  app.scene?.resolvePrincessChoice(choice);
}

export function applyMoonDeerNodeCue(cue?: DialogueCue) {
  if (!app.scene || !app.moonDeerStage || !cue) return;
  const stage = app.moonDeerStage;
  const cutsceneClock = stage.startedAt + stage.elapsed;
  stage.cue = cue;
  stage.cueAt = cutsceneClock;
  if (cue === "bestow-mirror") {
    stage.mirrorGivenAt = cutsceneClock;
    app.save.moonMirror = true;
    app.save.moonDeerMet = true;
    const deerLog = encodeLog("log.moonDeer");
    if (!app.save.logs.includes(MOON_DEER_LOG_ENTRY) && !app.save.logs.includes(deerLog)) {
      app.save.logs.push(deerLog);
    }
    app.moonDeerMirrorBannerUntil = cutsceneClock + 4.5;
    app.sfx.play("moonMirror");
    app.scene.effects.burst(
      app.moonDeerStage.heroX,
      app.moonDeerStage.heroY - 34,
      app.scene.clock,
      "collect",
      app.reduced,
    );
    persist();
  } else if (cue === "mirror-scan") {
    app.sfx.play("moonScan");
    app.scene.effects.burst(
      app.moonDeerStage.heroX,
      app.moonDeerStage.heroY - 36,
      app.scene.clock,
      "collect",
      app.reduced,
    );
  } else if (cue === "sister-warn") {
    app.scene.elvenGatePulseAt = app.scene.clock;
    app.sfx.play("morningStarWarn");
    app.scene.effects.burst(
      ELVEN_SKY_GATE.x,
      ELVEN_SKY_GATE.gateBaseY - 70,
      app.scene.clock,
      "awaken",
      app.reduced,
    );
  }
}

export function startMoonDeerCutscene(targetScene: AppSceneRef) {
  targetScene.x = ELVEN_SKY_GATE.x - 95;
  targetScene.y = ELVEN_SKY_GATE.platformY;
  targetScene.vx = 0;
  targetScene.vy = 0;
  targetScene.facing = 1;
  targetScene.onGround = true;
  targetScene.skills.cancel();
  targetScene.clearInput();
  targetScene.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
  const script = buildMoonDeerScript(app.save);
  app.moonDeerDialog = createDialogueState(script);
  app.moonDeerBlipCounter = 0;
  app.moonDeerMirrorBannerUntil = -999;
  const firstNode = currentDialogueNode(app.moonDeerDialog);
  app.moonDeerStage = {
    active: true,
    startedAt: targetScene.clock,
    elapsed: 0,
    cue: firstNode?.cue ?? "bind",
    mood: firstNode?.mood ?? "annoyed",
    cueAt: targetScene.clock,
    mirrorGivenAt: -999,
    vanishAt: -999,
    heroX: targetScene.x,
    heroY: targetScene.y,
  };
  targetScene.elvenGatePulseAt = targetScene.clock;
  app.sfx.play("moonBind");
  targetScene.effects.burst(
    targetScene.x,
    targetScene.y - 30,
    targetScene.clock,
    "collect",
    app.reduced,
  );
  syncBgm(0);
  render();
}

export function finishMoonDeerCutscene(wasSkipped = false) {
  if (!app.scene) return;
  app.save.moonDeerMet = true;
  app.save.moonMirror = true;
  const deerLog = encodeLog("log.moonDeer");
  if (!app.save.logs.includes(MOON_DEER_LOG_ENTRY) && !app.save.logs.includes(deerLog)) {
    app.save.logs.push(deerLog);
  }
  app.moonDeerDialog = null;
  app.moonDeerMirrorBannerUntil = -999;
  app.scene.statusPreview = undefined;
  app.scene.clearInput();
  if (app.moonDeerStage) {
    app.moonDeerStage.active = false;
    app.moonDeerStage.vanishAt = app.scene.clock;
    app.moonDeerStage.cue = "vanish";
    app.moonDeerStage.cueAt = app.scene.clock;
  }
  app.sfx.play("moonVanish");
  app.scene.effects.burst(
    ELVEN_SKY_GATE.x + 120,
    ELVEN_SKY_GATE.platformY - 52,
    app.scene.clock,
    "collect",
    app.reduced,
  );
  persist();
  syncBgm(0);
  if (wasSkipped) {
    toast(t("town.toast.mirrorGot"));
  } else {
    render();
  }
}

export function syncMoonDeerNodeView() {
  if (!app.moonDeerDialog || !app.moonDeerStage) return;
  if (app.moonDeerDialog.finished) {
    finishMoonDeerCutscene(app.moonDeerDialog.skipped);
    return;
  }
  const node = currentDialogueNode(app.moonDeerDialog);
  if (node) {
    app.moonDeerStage.mood = node.mood;
    if (node.cue !== app.moonDeerStage.cue) {
      applyMoonDeerNodeCue(node.cue);
    }
  }
  render();
}

export function stepMoonDeerCutscene(dt: number) {
  const stage = app.moonDeerStage;
  const dialogue = app.moonDeerDialog;
  if (!stage || !dialogue) return;

  stage.elapsed += dt;
  const wasRevealed = isLineFullyRevealed(dialogue);
  const { state, newlyRevealedChars } = stepDialogueTyping(
    dialogue, dt, dialogueRate(getLocale(), 34),
  );
  app.moonDeerDialog = state;
  const mirrorBannerExpired =
    app.moonDeerMirrorBannerUntil >= 0 &&
    stage.startedAt + stage.elapsed >= app.moonDeerMirrorBannerUntil;
  if (mirrorBannerExpired) app.moonDeerMirrorBannerUntil = -999;

  if (newlyRevealedChars > 0) {
    app.moonDeerBlipCounter += newlyRevealedChars;
    if (app.moonDeerBlipCounter >= 3) {
      app.moonDeerBlipCounter = 0;
      app.sfx.play("moonBlip", 860 + (state.revealedChars % 4) * 60);
    }
  }

  const node = currentDialogueNode(state);
  const fullyRevealed = isLineFullyRevealed(state);
  if (mirrorBannerExpired || (!wasRevealed && fullyRevealed && node?.choices?.length)) {
    render();
  } else if (node && newlyRevealedChars > 0) {
    const text = app.ui.querySelector(".cinema-text");
    if (text) text.textContent = node.text.slice(0, state.revealedChars);
    const hint = app.ui.querySelector(".cinema-hint");
    if (hint && fullyRevealed) hint.textContent = t("cinema.hintContinue");
  }
}

export function advanceMoonDeerCutscene() {
  if (!app.moonDeerDialog) return;
  const prevId = app.moonDeerDialog.currentId;
  const wasRevealed = isLineFullyRevealed(app.moonDeerDialog);
  app.moonDeerDialog = advanceDialogue(app.moonDeerDialog);
  if (app.moonDeerDialog.finished) {
    finishMoonDeerCutscene(false);
    return;
  }
  if (!wasRevealed || app.moonDeerDialog.currentId !== prevId) {
    syncMoonDeerNodeView();
  }
}

export function chooseMoonDeerOption(choiceId: string) {
  if (!app.moonDeerDialog) return;
  const next = selectDialogueChoice(app.moonDeerDialog, choiceId);
  if (next === app.moonDeerDialog) return;
  app.moonDeerDialog = next;
  syncMoonDeerNodeView();
}

export function skipMoonDeerCutscene() {
  if (!app.moonDeerDialog) return;
  app.moonDeerDialog = skipDialogue(app.moonDeerDialog);
  finishMoonDeerCutscene(true);
}
