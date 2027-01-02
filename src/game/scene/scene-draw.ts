import type { JourneySceneContext } from "./scene-context.ts";
import { isChimeSylph } from "../../ai/chime-sylph.ts";
import { isPrismWeaver, PRISM_BEAM_WINDUP } from "../../ai/prism-weaver.ts";
import type { DewGuardian } from "../../boss";
import { getLocale } from "../../i18n/index.ts";
import { worldXVisualTheme } from "../../canopy-theme";
import { ELVEN_SKY_GATE, isInElvenGateSummitZone } from "../../elven-gate.ts";
import { encounterBounds, GROUND_Y, rooms, samplePlatformHeight, WORLD_WIDTH } from "../../level";
import { drawMoonDeerCutscene } from "../../moon-deer-art.ts";
import { MorgaArt } from "../../morga-art.ts";
import { isInOutland, OUTLAND_B2_Y, OUTLAND_MAX_X, OUTLAND_ORIGIN_X, outlandFloorAt } from "../../outland-level.ts";
import { outlandVisualTheme } from "../../outland-theme.ts";
import { PRINCESS_ELEMENTS } from "../../princess";
import { PrincessArt } from "../../princess-art";
import { isInTown, TOWN_STREET_Y } from "../../town/level.ts";
import { drawAbyssPrisms } from "../abyss-prisms.ts";
import { app, bossCleared, gateOpen, pixelRatio } from "../app-state.ts";
import { drawCombatHazards } from "../hazards.ts";
import { computePrismBeamPath, type PrismPreviewBeam } from "../prism-mirrors.ts";
import { drawWorldInteractables } from "../world-draw.ts";
import type { IntentTarget } from "@kisara-lab/action-a";
import Phaser from "phaser";

export function princessTrailPct(this: JourneySceneContext): number {
    if (!this.princess) return 100;
    const pct = Math.max(
      0,
      Math.min(100, (this.princess.hp / this.princess.maxHp) * 100),
    );
    return Math.max(pct, this.princessTrail);
  }

export function bossTrailPct(this: JourneySceneContext, b: DewGuardian): number {
    const pct = Math.max(0, Math.min(100, (b.hp / b.maxHp) * 100));
    return Math.max(pct, this.bossTrail.get(String(b.id)) ?? pct);
  }

export function spawnFloatText(this: JourneySceneContext, label: string, x: number, y: number, color = "#fff2c2") {
    if (!this.add) return;
    const text = this.add
      .text(x, y, label, {
        fontFamily: "Microsoft YaHei",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#102826",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setResolution(pixelRatio())
      .setDepth(12);
    this.floats.push({ text, born: performance.now(), x, y });
  }

export function clearFloats(this: JourneySceneContext) {
    for (const f of this.floats) f.text.destroy();
    this.floats = [];
  }

export function invalidateGuideCache(this: JourneySceneContext) {
    this.guideCacheAt = -999;
  }

export function updateAttention(this: JourneySceneContext) {
    const clear = (x: number) =>
      !rooms.some(
        (room, i) =>
          !gateOpen(i) &&
          room.gate > Math.min(this.x, x) &&
          room.gate < Math.max(this.x, x),
      );
    const candidates: IntentTarget[] = this.enemies
      .filter((e) => !e.dormant)
      .map((e) => ({
        id: String(e.id),
        x: e.x,
        y: e.y,
        threat: e.phase === "windup" || e.phase === "strike",
        valid: e.hp > 0 && clear(e.x),
      }));
    for (const b of this.bosses)
      candidates.push({
        id: `boss:${b.id}`,
        x: b.x,
        y: b.y,
        threat: [
          "warn",
          "charge",
          "slam-warn",
          "slam",
          "leap-warn",
          "leap",
          "sweep-warn",
          "sweep",
        ].includes(b.phase),
        valid: !["sleep", "defeated", "intro"].includes(b.phase) && clear(b.x),
      });
    this.intentTarget = this.intentSelector.choose(
      this.clock,
      this.x,
      this.y,
      this.facing,
      candidates,
    );
  }

export function stepPreviewLotusPose(this: JourneySceneContext, now: number) {
    const pose = this.previewLotusPose;
    if (!pose) return;
    const e = this.enemies.find((m) => m.elite === "lotus");
    if (!e) return;
    e.dir = -1;
    e.attackDir = -1;
    if (
      pose === "idle" ||
      pose === "volley-warn" ||
      pose === "snipe-warn" ||
      pose === "snipe-up" ||
      pose === "stagger"
    ) {
      e.y = GROUND_Y;
      e.vx = 0;
      e.vy = 0;
      if (
        pose === "volley-warn" ||
        pose === "snipe-warn" ||
        pose === "snipe-up"
      ) {
        e.phase = "windup";
        e.phaseAt = now - 0.56;
        e.warn = 0.08;
        e.lotusMode = pose === "volley-warn" ? "volley" : "snipe";
        e.lotusAimX = this.x;
        e.lotusAimY = pose === "snipe-up" ? GROUND_Y - 195 : this.y - 34;
      } else if (pose === "stagger") {
        e.phase = "recover";
        e.lotusStaggerUntil = now + 99;
      } else {
        e.phase = "engage";
      }
      return;
    }
    const cycleMap: Record<string, number> = {
      alert: 0.45,
      volley: 0.2,
      snipe: 0.22,
      hop: 0.38,
      pass: 0.48,
      recover: 0.5,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.previewLotusCycleAt >= cycle) {
      this.previewLotusCycleAt = now;
      e.phaseAt = now;
    }
    const u = Math.max(
      0,
      Math.min(1, (now - this.previewLotusCycleAt) / cycle),
    );
    if (pose === "volley" || pose === "snipe") {
      e.phase = "strike";
      e.lotusLastMode = pose;
      e.vx = pose === "snipe" ? 130 : 80;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "hop") {
      e.phase = "hop";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 34;
      e.vx = 280;
      e.vy = u < 0.5 ? -140 : 120;
    } else if (pose === "pass") {
      e.phase = "pass";
      e.y = GROUND_Y - Math.sin(u * Math.PI) * 46;
      e.vx = -290;
      e.vy = u < 0.5 ? -160 : 140;
    } else if (pose === "alert") {
      e.phase = "alert";
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    } else if (pose === "recover") {
      e.phase = "recover";
      e.lotusStaggerUntil = undefined;
      e.vx = 0;
      e.vy = 0;
      e.y = GROUND_Y;
    }
  }

export function stepPreviewPrincessPose(this: JourneySceneContext, now: number) {
    const p = this.princess;
    const pose = this.previewPrincessPose;
    if (!p || !pose) return;
    const cx = (p.arena.left + p.arena.right) / 2;
    p.x = cx + 70;
    p.facing = -1;
    p.vx = 0;
    p.vy = 0;
    if (pose === "dialog") {
      p.phase = "dialog";
      p.lift = 24;
      return;
    }
    if (
      pose === "chant" ||
      pose === "chant-enchant" ||
      pose === "chant-hybrid" ||
      pose === "chant-spell"
    ) {
      p.phase = "chant";
      p.phaseAt = now - 0.5;
      p.until = now + 99;
      p.lastChantMode = undefined;
      p.chantReleaseAt = -10;
      p.pendingChant =
        pose === "chant-enchant"
          ? {
              mode: "dual-enchant",
              slots: [
                { mode: "enchant", element: "flame", expiresAt: now + 99 },
                { mode: "enchant", element: "storm", expiresAt: now + 99 },
              ],
            }
          : pose === "chant-spell"
            ? {
                mode: "dual-spell",
                slots: [
                  { mode: "spell", element: "starlight", expiresAt: now + 99 },
                  { mode: "spell", element: "storm", expiresAt: now + 99 },
                ],
              }
            : {
                mode: "hybrid",
                slots: [
                  { mode: "enchant", element: "frost", expiresAt: now + 99 },
                  { mode: "spell", element: "flame", expiresAt: now + 99 },
                ],
              };
      p.slots =
        pose === "chant-enchant"
          ? [
              { mode: "enchant", element: "flame", expiresAt: now + 99 },
              { mode: "enchant", element: "storm", expiresAt: now + 99 },
            ]
          : pose === "chant-hybrid" || pose === "chant"
            ? [{ mode: "enchant", element: "frost", expiresAt: now + 99 }, null]
            : [null, null];
      p.lift = pose === "chant-spell" ? 30 : 28;
      return;
    }
    if (
      pose === "enchant-release" ||
      pose === "hybrid-release" ||
      pose === "spell-release"
    ) {
      const mode =
        pose === "enchant-release"
          ? "dual-enchant"
          : pose === "hybrid-release"
            ? "hybrid"
            : "dual-spell";
      p.phase = "stalk";
      p.lastChantMode = mode;
      const pulse = 0.05 + (now % 0.22);
      p.chantReleaseAt = now - pulse;
      p.phaseAt = p.chantReleaseAt;
      if (pose === "enchant-release") {
        p.slots = [
          { mode: "enchant", element: "flame", expiresAt: now + 99 },
          { mode: "enchant", element: "storm", expiresAt: now + 99 },
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.flame.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      } else if (pose === "hybrid-release") {
        p.slots = [
          { mode: "enchant", element: "frost", expiresAt: now + 99 },
          null,
        ];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.frost.tint,
          PRINCESS_ELEMENTS.flame.tint,
        ];
      } else {
        p.slots = [null, null];
        p.chantReleaseColors = [
          PRINCESS_ELEMENTS.starlight.tint,
          PRINCESS_ELEMENTS.storm.tint,
        ];
      }
      p.lift = pose === "spell-release" ? 26 : 24;
      return;
    }
    if (pose === "bound") {
      p.phase = "bound";
      p.parryStagger = false;
      p.chantInterrupted = false;
      p.until = now + 1.2;
      p.lift = 4;
      return;
    }
    if (pose === "stagger") {
      p.phase = "recover";
      p.parryStagger = true;
      p.chantInterrupted = true;
      p.chantInterruptedAt = now - 0.25;
      p.until = now + 99;
      p.lift = 4;
      return;
    }
    const cycleMap: Record<string, number> = {
      flurry1: 0.28,
      flurry2: 0.28,
      flurry3: 0.3,
      dash: 0.34,
      rise: 0.34,
      awaken: 1.08,
      verdict1: 0.4,
      verdict2: 0.4,
      verdict3: 0.42,
    };
    const cycle = cycleMap[pose];
    if (!cycle) return;
    if (now - this.princessCycleAt >= cycle) {
      this.princessCycleAt = now;
      p.phaseAt = now;
      p.verdictStepAt = now;
    }
    const elapsed = now - this.princessCycleAt;
    if (pose === "flurry1" || pose === "flurry2" || pose === "flurry3") {
      p.phase = "flurry";
      p.comboStep = pose === "flurry1" ? 0 : pose === "flurry2" ? 1 : 2;
      p.vx = p.facing * 260;
      p.lift = 10;
    } else if (pose === "dash") {
      p.phase = "dash";
      p.vx = p.facing * 580;
      p.lift = 10;
    } else if (pose === "rise") {
      p.phase = "rise";
      p.lift = 16 + Math.min(1, elapsed / 0.28) * 58;
      p.vy = -260;
    } else if (pose === "awaken") {
      p.phase = "awaken";
      p.phase2 = true;
      p.lift = 46;
      p.vy = -120;
    } else if (
      pose === "verdict1" ||
      pose === "verdict2" ||
      pose === "verdict3"
    ) {
      p.phase = "verdict";
      p.phase2 = true;
      p.verdictStep = pose === "verdict1" ? 1 : pose === "verdict2" ? 2 : 3;
      p.vx = p.facing * 440;
      p.lift = 22;
    }
  }

export function draw(this: JourneySceneContext, frameDt = 0) {
    const curLocale = getLocale();
    if (this.lastTextLocale && this.lastTextLocale !== curLocale) {
      for (const txt of this.texts.values()) txt.destroy();
      this.texts.clear();
    }
    this.lastTextLocale = curLocale;
    const inOutDraw = isInOutland(this.x);
    const inTownDraw =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townCameraOpen =
      inTownDraw || (!!app.save.town?.gateOpened && this.x < 720);
    const cam = this.cameras.main;
    const vw = this.scale.width,
      vh = this.scale.height;
    const effectTime =
      app.mode === "end" && !app.reduced
        ? this.clock + Math.min(2.2, (performance.now() - this.endingAt) / 1000)
        : this.clock;
    const arena = this.arena;
    const inCombat = !!(arena || this.lockedEncounter);
    const lookDown =
      this.onGround &&
      this.y <
        (inOutDraw
          ? outlandFloorAt(this.x, this.y)
          : inTownDraw
            ? TOWN_STREET_Y
            : GROUND_Y) -
          40 &&
      Math.abs(this.vx) < 25 &&
      this.downHoldAt >= 0 &&
      this.clock - this.downHoldAt > 0.22;
    const gazingElven =
      !inOutDraw &&
      !inTownDraw &&
      this.clock < this.elvenGazeUntil &&
      Math.abs(this.x - ELVEN_SKY_GATE.x) < 620;
    const inElvenSummit =
      !inOutDraw && !inTownDraw && isInElvenGateSummitZone(this.x, this.y);
    const encounter = this.lockedEncounter
      ? {
          ...encounterBounds(this.lockedEncounter),
          floor: this.lockedEncounter.y,
        }
      : undefined;
    const groundPlatform =
      this.onGround && this.groundIndex >= 0
        ? this.activePlatforms()[this.groundIndex]
        : undefined;
    const groundY = groundPlatform
      ? (groundPlatform.baseY ?? groundPlatform.y)
      : undefined;
    const townLimits = townCameraOpen
      ? this.town.getCameraLimits(!!app.save.town?.gateOpened)
      : null;
    const frame = this.framing.update(
      app.mode === "end"
        ? {
            x: this.x,
            y: this.y,
            vx: 0,
            vy: 0,
            onGround: this.onGround,
            clock: effectTime,
          }
        : {
            x: this.x,
            y: this.y,
            vx: this.vx,
            vy: this.vy,
            onGround: this.onGround,
            groundY,
            clock: this.clock,
            arena,
            encounter,
            lookDown,
            lookUp: gazingElven ? 780 : inElvenSummit ? 78 : 0,
            minY:
              gazingElven || inElvenSummit
                ? -440
                : townCameraOpen
                  ? -220
                  : -120,
          },
      vw,
      vh,
      pixelRatio() * Math.max(0.65, Math.min(1.35, vh / pixelRatio() / 740)),
      inOutDraw
        ? OUTLAND_MAX_X
        : townLimits
          ? townLimits.worldWidth
          : WORLD_WIDTH,
      inOutDraw
        ? OUTLAND_B2_Y
        : townLimits
          ? townLimits.floorY
          : GROUND_Y,
      app.reduced,
      inOutDraw ? OUTLAND_ORIGIN_X : townLimits ? townLimits.minX : 0,
    );
    const jolt = (this.clock - this.punchAt) / 0.24;
    const zoom =
      frame.zoom *
      (1 +
        (app.reduced || jolt < 0 || jolt >= 1
          ? 0
          : this.punchPower * (1 - jolt) ** 2));
    cam.setZoom(zoom);
    this.applyOutlandBounds();
    // Push in toward the hero rather than the corner of the view.
    const pull = 1 - frame.zoom / zoom;
    cam.scrollX = cam.clampX(frame.x + (this.x - frame.x) * pull);
    // On a narrow display the camera fits the arena's full width. Its fixed
    // 290 world units below the floor can then fit behind the skill bar.
    const combatFloor = arena?.floor ?? encounter?.floor;
    const scrollY = frame.y + (this.y - 30 - frame.y) * pull;
    cam.scrollY = cam.clampY(
      combatFloor !== undefined && app.mode === "play"
        ? Math.max(scrollY, combatFloor - (0.68 * vh) / zoom)
        : scrollY,
    );
    const viewW = vw / cam.zoom;
    // Prompts are centered on their target. A long translation at the gate
    // can otherwise start off screen and hide the key the player must press.
    const prompt = this.label;
    if (prompt.visible) {
      const margin = 8;
      const padding = (prompt.padding.left ?? 0) + (prompt.padding.right ?? 0);
      const wrap = Math.max(64, Math.floor(viewW - 2 * margin - padding));
      if (prompt.style.wordWrapWidth !== wrap) prompt.setWordWrapWidth(wrap, true);
      const inset = margin + prompt.displayWidth / 2;
      prompt.x = Math.min(
        cam.scrollX + viewW - inset,
        Math.max(cam.scrollX + inset, prompt.x),
      );
    }
    const bg = this.bg;
    bg.setPosition(cam.scrollX, cam.scrollY).setScale(1 / cam.zoom);
    bg.clear();
    this.updateAttention();
    const visualTheme = inOutDraw
      ? outlandVisualTheme(this.x, this.y)
      : worldXVisualTheme(this.x);
    const canopyWindDir =
      (this.windTurns["wind-glide-4"] ?? -1) > this.clock ? -1 : 1;
    if (!this.terrainPreviewMode) {
      this.support = groundPlatform
        ? {
            id: `${isInTown(this.x) ? (this.town?.plane ?? "town") : "world"}-${this.groundIndex}`,
            x: groundPlatform.x,
            y: groundPlatform.y,
            left: groundPlatform.x,
            right: groundPlatform.x + groundPlatform.w,
            slope: groundPlatform.slope,
            heightAt:
              groundPlatform.slope || groundPlatform.steps
                ? (wx: number) => samplePlatformHeight(groundPlatform, wx)
                : undefined,
          }
        : undefined;
    }
    this.art.draw(
      this,
      cam,
      this.region,
      vw,
      vh,
      app.reduced,
      app.mode === "title" || !this.started,
      !inTownDraw && app.quality !== "soft",
      inCombat,
      visualTheme,
      canopyWindDir,
      {
        elevatorActive: !!app.save.outlandSeal,
        bossPhase2: !!this.morga?.phase2,
      },
      {
        pulseAge: this.clock - this.elvenGatePulseAt,
        royalResonance:
          (app.save.bestiary["boss:elf-princess"] ?? 0) > 0 ||
          app.save.outlandSeal === true ||
          app.save.moonMirror === true,
      },
      {
        intelStance: app.save.town?.intelStance,
        outlandOrbShattered: app.save.town?.outlandOrbShattered,
      },
    );
    if (!this.started || app.mode === "title") {
      this.town?.setVisible(false);
    } else {
      this.town?.setVisible(true);
      this.town?.step(
        Math.min(0.05, Math.max(0, frameDt)),
        effectTime,
        this.x,
        this.y,
        cam,
        vw,
        vh,
        app.save,
      );
    }
    this.effects.draw(effectTime, this, app.reduced);
    this.skillArt.draw(
      this.clock,
      this,
      this.skillPose,
      app.reduced,
      this.started && app.mode !== "title",
      this.training && this.x < 1100,
    );
    this.bosses.forEach((b, i) =>
      this.guardianArts[i]?.draw(
        b,
        this.clock,
        this.started && app.mode !== "title" && Math.abs(this.x - b.arena.x) < 1800,
        app.reduced,
        { id: "hero", x: this.x, y: this.y, threat: true },
      ),
    );
    if (this.princess && this.started && app.mode !== "title") {
      this.princessArt ??= new PrincessArt(this);
      this.princessArt.draw(
        this.princess,
        { id: "hero", x: this.x, y: this.y, threat: true },
        this.clock,
        app.reduced,
      );
    } else {
      this.princessArt?.hide();
    }
    if (this.morga && this.started && app.mode !== "title" && inOutDraw) {
      this.morgaArt ??= new MorgaArt(this);
      this.morgaArt.draw(
        this.morga,
        this.clock,
        this.y >= 1300 && Math.abs(this.x - this.morga.x) < 1800,
        app.reduced,
        viewW,
        { id: "hero", x: this.x, y: this.y, threat: true },
      );
    } else {
      this.morgaArt?.hide();
    }
    this.guideArt.draw(
      this.clock,
      cam,
      this,
      this.nextGuideStep,
      this.started &&
        app.mode !== "title" &&
        this.guideEnabled &&
        this.guideObjective.id !== "final-rest" &&
        !(
          this.label.visible &&
          Math.hypot(
            this.x - this.guideObjective.x,
            this.y - this.guideObjective.y,
          ) < 120
        ),
      app.reduced,
    );
    this.windArt.draw(
      this.clock,
      cam,
      this,
      app.reduced,
      this.started && app.mode !== "title",
      this.windTurns,
      inCombat,
    );
    this.creatures.draw(
      this.enemies,
      this.clock,
      cam,
      app.reduced,
      this.started && app.mode !== "title",
      this.x,
      this.y,
    );
    const g = this.g;
    const cg = this.combatG;
    g.setVisible(this.started && app.mode !== "title");
    cg.setVisible(this.started && app.mode !== "title");
    if (!this.started || app.mode === "title") {
      cg.clear();
      this.moonDeerG?.clear().setVisible(false);
      this.moonDeerAir?.clear().setVisible(false);
      this.terrainG?.clear().setVisible(false);
      this.texts.forEach((t) => t.setVisible(false));
      return;
    }
    this.usedTexts.clear();
    g.clear();
    cg.clear();
    const drawText = worldText.bind(this);
    drawWorldInteractables(g, {
      camScrollX: cam.scrollX,
      viewW,
      clock: this.clock,
      reduced: app.reduced,
      x: this.x,
      y: this.y,
      training: this.training,
      save: app.save,
      gateOpen,
      lockedEncounter: this.lockedEncounter,
      bosses: this.bosses,
      bossCleared,
      beads: this.beads,
      collected: this.collected,
      springAt: this.springAt,
      brokenProps: this.brokenProps,
      worldText: drawText,
    });
    drawCombatHazards(cg, {
      clock: this.clock,
      reduced: app.reduced,
      x: this.x,
      y: this.y,
      dollRecoveryActive: !!(
        this.doll.state.active &&
        this.doll.state.recoverReady &&
        !this.doll.state.recovered
      ),
      venomPools: this.venomPools,
      thunderBolts: this.thunderBolts,
      lotusMines: this.lotusMines,
      knightSnares: this.knightSnares,
      elfHazards: this.elfHazards,
      witchHazards: this.witchHazards,
      frostPillars: this.frostPillars,
      chimeBells: this.chimeBells,
      chimeUpdrafts: this.chimeUpdrafts,
      chimePulses: this.chimePulses,
      chimeChordWarning: this.enemies.some(
        (e) =>
          e.hp > 0 &&
          isChimeSylph(e) &&
          e.phase === "windup" &&
          e.chimeSkill === "chord",
      ),
      prismMirrors: this.prismMirrors,
      prismBeams: this.prismBeams,
      prismPreviewBeams: this.enemies
        .filter(
          (e) =>
            e.hp > 0 &&
            isPrismWeaver(e) &&
            e.phase === "windup" &&
            e.prismSkill === "beam" &&
            e.bound <= this.clock,
        )
        .map((e): PrismPreviewBeam => {
          const sx = e.x + e.attackDir * 24;
          const sy = e.y - 34;
          const tx = e.prismTargetX ?? this.x;
          const ty = e.prismTargetY ?? this.y - 32;
          const active = this.prismMirrors.filter(
            (m) => m.sourceId === e.id && this.clock < m.expiresAt,
          );
          const res = computePrismBeamPath({ x: sx, y: sy }, active, {
            x: tx,
            y: ty,
          });
          return {
            points: res.points,
            progress: Math.max(0, Math.min(1, 1 - e.warn / PRISM_BEAM_WINDUP)),
            hitsWeaver: res.hitsWeaver,
            reflectedCount: res.reflectedCount,
          };
        }),
      groundWaves: this.groundWaves,
      projectiles: this.projectiles,
      drops: this.drops,
      worldText: drawText,
    });
    if (this.abyssPrisms.length > 0) {
      drawAbyssPrisms(cg, this.abyssPrisms, this.enemies, this.clock, app.reduced);
    }
    if (app.moonDeerStage && this.started && !inOutDraw) {
      this.moonDeerG ??= this.add.graphics().setDepth(6);
      this.moonDeerAir ??= this.add
        .graphics()
        .setDepth(6.4)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.moonDeerG.setVisible(true);
      this.moonDeerAir.setVisible(true);
      drawMoonDeerCutscene(
        this.moonDeerG,
        this.moonDeerAir,
        app.moonDeerStage.active
          ? app.moonDeerStage.startedAt + app.moonDeerStage.elapsed
          : this.clock,
        app.reduced,
        app.moonDeerStage,
      );
    } else if (this.moonDeerG && this.moonDeerAir) {
      this.moonDeerG.clear().setVisible(false);
      this.moonDeerAir.clear().setVisible(false);
    }
    if (this.terrainPreviewMode) {
      const tg = (this.terrainG ??= this.add.graphics().setDepth(4));
      tg.clear();
      tg.setVisible(true);
      const tm = this.terrainPreviewMode;
      if (tm === "steps") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        tg.fillRect(820, GROUND_Y - 14, 96, 18);
        tg.strokeRect(820, GROUND_Y - 14, 96, 18);
        tg.fillRect(868, GROUND_Y - 28, 84, 14);
        tg.strokeRect(868, GROUND_Y - 28, 84, 14);
      } else if (tm === "slope") {
        tg.fillStyle(0x284e4a, 0.94);
        tg.lineStyle(2, 0x9bd4b5, 0.9);
        const y0 = GROUND_Y + 28,
          y1 = GROUND_Y - 36;
        tg.beginPath();
        tg.moveTo(730, GROUND_Y + 4);
        tg.lineTo(730, y0);
        tg.lineTo(950, y1);
        tg.lineTo(950, GROUND_Y + 4);
        tg.closePath();
        tg.fillPath();
        tg.strokePath();
      } else if (tm === "edge") {
        tg.fillStyle(0x0f2426, 0.95);
        tg.fillRect(860, GROUND_Y - 2, 180, 90);
        tg.fillStyle(0x2d5852, 0.96);
        tg.lineStyle(2.2, 0xb8ebd0, 0.9);
        tg.fillRect(730, GROUND_Y - 18, 130, 22);
        tg.strokeRect(730, GROUND_Y - 18, 130, 22);
      } else if (tm === "wall") {
        tg.fillStyle(0x244744, 0.96);
        tg.lineStyle(2.2, 0xa8e0c2, 0.9);
        tg.fillRect(860, GROUND_Y - 220, 44, 220);
        tg.strokeRect(860, GROUND_Y - 220, 44, 220);
      }
    } else if (this.terrainG) {
      this.terrainG.clear().setVisible(false);
    }
    const nowReal = performance.now();
    this.floats = this.floats.filter((f) => {
      const age = (nowReal - f.born) / 850;
      if (age >= 1) {
        f.text.destroy();
        return false;
      }
      f.text.setPosition(f.x, f.y - age * 36);
      f.text.setAlpha(1 - age * age);
      return true;
    });
    this.texts.forEach((t, key) => t.setVisible(this.usedTexts.has(key)));
  }

function worldText(
  this: JourneySceneContext,
  text: string,
  x: number,
  y: number,
  size: number,
  color: number,
  slot?: string,
) {
  // A moving hint owns one text object regardless of subpixel movement.
  const key = slot ?? `${text}-${x}-${y}`;
  this.usedTexts.add(key);
  const cached = this.texts.get(key);
  if (cached) {
    if (slot) {
      cached.setPosition(x, y);
      if (cached.text !== text) cached.setText(text);
    }
    return;
  }
  this.texts.set(
    key,
    this.add
      .text(x, y, text, {
        fontFamily: "Georgia",
        fontSize: `${size}px`,
        color: `#${color.toString(16).padStart(6, "0")}`,
        stroke: "#0c2224",
        strokeThickness: 2,
        letterSpacing: text.length > 22 ? 1 : 3,
      })
      .setResolution(pixelRatio())
      .setDepth(2),
  );
}
