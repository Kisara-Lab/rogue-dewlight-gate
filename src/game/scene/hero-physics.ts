import type { JourneySceneContext } from "./scene-context.ts";
import { isChimeSylph } from "../../ai/chime-sylph.ts";
import { isElfLegion } from "../../ai/elf-legion.ts";
import { resetEliteCombatState } from "../../ai/elites.ts";
import { FROST_FREEZE_IMMUNE, FROST_STRUGGLE_HITS, isFrostWarden } from "../../ai/frost-warden.ts";
import { overheatPrismWeaver, PRISM_OVERHEAT_DOUBLE, PRISM_OVERHEAT_SINGLE, PRISM_PARRY_STAGGER } from "../../ai/prism-weaver.ts";
import { isRiftWitch, resolveRiftWitchAegisHit } from "../../ai/rift-witch.ts";
import { bindGuardian, type DewGuardian, hitGuardian } from "../../boss";
import { creatureKind } from "../../content/creatures.ts";
import { isMajorOrLegionElite } from "../../content/elites.ts";
import { isSkill, MOVES, nextAttack, PARRY_WINDOW, SECOND_STAGE, SKILL_IDS, skillBlockText, type SkillId, SKILLS } from "../../content/skills.ts";
import { coordinateCreatures, type CreatureEvent, creatureTuning, type Enemy, hurtCreature, staggerCreature, stepCorpseCollisions, stepCreature } from "../../creature";
import { currentDialogueNode, isLineFullyRevealed, stepDialogueTyping } from "../../dialogue.ts";
import { sampleElvenStarDraft } from "../../elven-gate.ts";
import { encodeLog, getLocale, i18n, t, tSkillName } from "../../i18n/index.ts";
import { GROUND_Y, type Platform, platforms, ROOM_WIDTH, rooms, samplePlatformHeight, springPads, WORLD_WIDTH } from "../../level";
import { bindMorgaBoss, hitMorgaBoss } from "../../morga-boss.ts";
import { isInOutland, OUTLAND_B1_Y, OUTLAND_B2_Y, OUTLAND_ELEVATOR, OUTLAND_MAX_X, OUTLAND_ORIGIN_X, OUTLAND_SHAFT, outlandDividerSlabs, outlandFloorAt } from "../../outland-level.ts";
import { bindElvenPrincess, hitElvenPrincess } from "../../princess";
import { cleanseVenomPools } from "../../projectiles";
import { defaultTownSave, recordBestiary } from "../../state";
import { hasTownItem } from "../../town/economy.ts";
import { isInTown, TOWN_FLOOR_LIMIT_Y, TOWN_MANOR_BASEMENT_Y, TOWN_MIN_X, TOWN_SECOND_Y, TOWN_SEWER_Y, TOWN_STREET_Y, type TownPlatform } from "../../town/level.ts";
import { townGroundYAt } from "../../town/wanted.ts";
import { WEST_ASSASSIN_PARRY_WINDOW } from "../../town/west-assassin.ts";
import { sampleWind } from "../../wind";
import { spawnAbyssPrism, stepAbyssPrisms } from "../abyss-prisms.ts";
import { app, gateOpen, persist, sound, toast } from "../app-state.ts";
import { detonateHostileChimeBells, sampleChimeUpdrafts, spawnChimeBells, spawnChimeUpdraft } from "../chime-bells.ts";
import { spawnFrostPillars } from "../frost-pillars.ts";
import { beamHitsPoint, computePrismBeamPath, spawnPrismMirrors } from "../prism-mirrors.ts";
import { render } from "../ui-events.ts";
import { allPlatforms } from "./scene-context.ts";
import type { SkillEvent } from "@kisara-lab/action-skill";
import Phaser from "phaser";

export function punch(this: JourneySceneContext, power: number) {
    if (app.reduced) return;
    this.punchAt = this.clock;
    this.punchPower = power;
  }

export function skillCostScaleNow(this: JourneySceneContext, now = this.clock) {
    const stats = this.stats;
    return (
      stats.skillCostScale *
      (stats.synergyBlinkWaltz && now < this.postDashUntil ? 0.5 : 1) *
      (hasTownItem(app.save, "sivi-pommel") ? 0.9 : 1)
    );
  }

export function skillInput(this: JourneySceneContext) {
    // A move faces the held direction, so a chained combo can turn around.
    const held = this.keys
      ? Number(this.down("D") || this.down("RIGHT")) -
        Number(this.down("A") || this.down("LEFT"))
      : 0;
    return {
      energy: this.energy / this.skillCostScaleNow(),
      grounded: this.onGround,
      facing: held || this.facing,
      blocked:
        this.doll.state.active ||
        this.stunned ||
        this.frozen ||
        this.clock < this.deflectedUntil,
    };
  }

export function resetAnimations(this: JourneySceneContext) {
    this.doll.reset();
    this.skills.reset();
    this.skillArt?.reset();
    this.intentSelector.reset();
    this.intentTarget = undefined;
    this.art?.reset();
    this.creatures?.reset();
    this.guardianArts.forEach((art) => art.actor.reset());
    this.princessArt?.actor.reset();
  }

export function clearInput(this: JourneySceneContext) {
    this.doll.clearBuffer();
    this.skills.clearBuffer();
    this.pendingKeys.clear();
    // A suspended render loop can retain DOM events across both menu toggles.
    // Reset the manager queue as well as key state so old actions cannot replay.
    const manager = this.input.keyboard?.manager;
    if (manager)
      (manager as unknown as { queue: KeyboardEvent[] }).queue.length = 0;
    this.input.keyboard?.resetKeys();
    for (const name of ["ATTACK", "PARRY"]) {
      const key = this.keys[name] as unknown as {
        isDown: boolean;
        _justDown: boolean;
      };
      if (key) key.isDown = key._justDown = false;
    }
    this.jumpAt = -999;
    this.bindInputAt = -999;
    this.dashInputAt = -999;
    this.dropUntil = -999;
    this.dropIndex = -1;
    this.jumpCuttable = false;
    this.downHoldAt = -1;
    this.accumulator = 0;
  }

export function down(this: JourneySceneContext, k: string) {
    return this.keys[k].isDown;
  }

export function pressed(this: JourneySceneContext, k: string) {
    const queued = this.pendingKeys.delete(k);
    const direct = Phaser.Input.Keyboard.JustDown(this.keys[k]);
    return queued || direct;
  }

export function step(this: JourneySceneContext, dt: number) {
    const now = this.clock;
    if (this.freezePreviewAi && this.terrainPreviewMode) {
      return;
    }
    if (app.moonDeerDialog && app.moonDeerStage) {
      this.x = app.moonDeerStage.heroX;
      this.y = app.moonDeerStage.heroY;
      this.vx = 0;
      this.vy = 0;
      this.facing = 1;
      this.onGround = true;
      this.statusPreview = { kind: "snared", intensity: 1, struggle: 0.25 };
      for (const k of [
        "ATTACK",
        "PARRY",
        "T",
        "F",
        "SPACE",
        "SHIFT",
        "V",
        "Q",
        "E",
        "R",
      ]) {
        this.pressed(k);
      }
      const wasRevealed = isLineFullyRevealed(app.moonDeerDialog);
      const typed = stepDialogueTyping(
        app.moonDeerDialog,
        dt,
        getLocale() === "en-US" ? 68 : 34,
      );
      app.moonDeerDialog = typed.state;
      if (typed.newlyRevealedChars > 0) {
        app.moonDeerBlipCounter += typed.newlyRevealedChars;
        if (app.moonDeerBlipCounter >= 3) {
          app.moonDeerBlipCounter = 0;
          app.sfx.play("moonBlip", 860 + (app.moonDeerDialog.revealedChars % 4) * 60);
        }
        const activeNode = currentDialogueNode(app.moonDeerDialog);
        const nowRevealed = isLineFullyRevealed(app.moonDeerDialog);
        if (!wasRevealed && nowRevealed && activeNode?.choices?.length) {
          render();
        } else if (activeNode) {
          const textEl = app.ui.querySelector<HTMLElement>(".cinema-text");
          if (textEl) {
            textEl.textContent = activeNode.text.slice(
              0,
              app.moonDeerDialog.revealedChars,
            );
          }
          if (nowRevealed) {
            const hintEl = app.ui.querySelector<HTMLElement>(".cinema-hint");
            if (hintEl) hintEl.textContent = t("cinema.hintContinue");
          }
        }
      }
      if (
        app.moonDeerMirrorBannerUntil >= 0 &&
        now >= app.moonDeerMirrorBannerUntil &&
        app.ui.querySelector(".relic-obtain-banner")
      ) {
        app.moonDeerMirrorBannerUntil = -999;
        render();
      }
      return;
    }
    const previousX = this.x;
    const locked = this.doll.state.active;
    const snared = !locked && now < this.snaredUntil;
    const stunned = !locked && now < this.stunnedUntil;
    const frozen = !locked && !stunned && now < this.frozenUntil;
    const deflected =
      !locked && !stunned && !frozen && now < this.deflectedUntil;
    if (stunned) {
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("SPACE");
      this.pressed("SHIFT");
      this.pressed("V");
    }
    if (frozen) {
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      this.pressed("V");
      if (
        this.pressed("SPACE") ||
        this.pressed("SHIFT") ||
        this.pressed("ATTACK")
      ) {
        this.freezeStruggleCount += 1;
        this.freezeStruggleAt = now;
        this.effects.burst(this.x, this.y - 28, now, "hit", app.reduced);
        if (this.freezeStruggleCount >= FROST_STRUGGLE_HITS) {
          this.frozenUntil = -999;
          this.freezeImmuneUntil = now + FROST_FREEZE_IMMUNE;
          this.freezeBreakAt = now;
          this.freezeStruggleCount = 0;
          this.effects.burst(this.x, this.y - 28, now, "awaken", app.reduced);
          this.skillArt.wave(this.x, this.y - 28, now, 0.9, false);
          app.sfx.play("shieldBreak");
          this.spawnFloatText(t("float.iceBurst"), this.x, this.y - 82, "#c0f6ff");
          this.damageEnemiesInRadius(this.x, this.y - 24, 115, 1, 55, now);
          render();
        } else {
          app.sfx.play("elfShieldClang");
          this.spawnFloatText(
            t("float.iceStruggle", { cur: this.freezeStruggleCount, max: FROST_STRUGGLE_HITS }),
            this.x,
            this.y - 76,
            "#9ef6ff",
          );
        }
      }
    }
    if (locked) {
      const jump = this.pressed("SPACE"),
        dash = this.pressed("SHIFT");
      if (jump || dash) this.doll.requestRecovery();
      this.pressed("ATTACK");
      this.pressed("PARRY");
      this.pressed("T");
      this.pressed("F");
      const wasRecovered = this.doll.state.recovered;
      this.doll.tick(dt, this.onGround, this.vx);
      if (!wasRecovered && this.doll.state.recovered) {
        const di =
          Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
        if (di) this.vx = di * 220;
        if (!this.onGround) this.vy = Math.min(this.vy, -240);
        this.airJumps = this.stats.maxAirJumps;
        this.energy = Math.min(100, this.energy + 10);
        this.effects.burst(this.x, this.y - 26, now, "collect", app.reduced);
        this.skillArt.wave(this.x, this.y - 26, now, 0.72, false);
        this.spawnFloatText(t("float.ukemi"), this.x, this.y - 70, "#befae0");
        app.sfx.play("doubleJump", 680);
      }
    }
    const dashing = now - this.dashAt < 0.19;
    if (this.wasDashing && !dashing) {
      this.postDashUntil = Math.max(this.postDashUntil, now + 1.2);
    }
    if (snared) {
      const queuedSkill = this.skills.snapshot().queued;
      if (
        queuedSkill === "branch" ||
        queuedSkill === "branch2" ||
        queuedSkill === "rise" ||
        queuedSkill === "rise2"
      ) {
        this.skills.clearBuffer();
      }
    }
    // Every press is handed to the runtime, which holds it until it can start:
    // through a swing, a dash or the tail of a stagger.
    for (const id of SKILL_IDS) {
      if (
        !this.pressed(SKILLS[id].key) ||
        locked ||
        stunned ||
        frozen ||
        deflected
      )
        continue;
      if (snared && (id === "branch" || id === "rise")) {
        toast(t("toast.voidChains"));
        continue;
      }
      const input = this.skillInput(),
        second = SECOND_STAGE[id];
      // Inside its window the same key performs the second stage.
      if (second && this.skills.reason(second, input) === null)
        this.skills.request(second, input);
      else if (!this.skills.request(id, input))
        toast(
          `${tSkillName(id, SKILLS[id].name)} · ${skillBlockText(this.skills.reason(id, input), this.skills.cooldowns[id])}`,
        );
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("PARRY")) {
      // The guard cuts a sword swing short; a skill has to finish first.
      const a = this.skills.active;
      if (a && MOVES[a.skill].kind === "attack") this.skills.cancel();
      this.skills.request("parry", this.skillInput());
    }
    const attackPressedNow =
      !locked && !stunned && !frozen && !deflected && this.pressed("ATTACK");
    const allowTownAttack = (() => {
      if (!attackPressedNow || !isInTown(this.x) || !this.town) return true;
      const eq = this.town.handleLeftClickDown();
      if (eq.justDrew && eq.nudgeToast) {
        app.sfx.play("ui", 620);
        toast(eq.nudgeToast);
      } else if (!eq.allowAttack && eq.nudgeToast) {
        toast(eq.nudgeToast);
      }
      return eq.allowAttack;
    })();
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !deflected &&
      ((attackPressedNow && allowTownAttack) ||
        (this.arena &&
          this.down("ATTACK") &&
          !this.skills.pending &&
          (!isInTown(this.x) || this.town?.etiquette.swordDrawn)))
    )
      this.skills.request(
        nextAttack(
          this.onGround,
          this.lastMove,
          now - this.lastMoveAt,
          this.down("S") || this.down("DOWN"),
        ),
        this.skillInput(),
      );
    const skillStep = this.skills.tick(dt, {
      ...this.skillInput(),
      hold: dashing,
    });
    if (skillStep.cost) {
      this.energy = Math.max(
        0,
        this.energy - skillStep.cost * this.skillCostScaleNow(now),
      );
      this.skillSpentAt = now;
    }
    for (const event of skillStep.events) {
      const move = MOVES[event.skill];
      if (event.type === "hit" && !app.reduced) {
        // A heavy blow shakes the place whether or not it lands.
        if (event.skill === "slash3" && this.onGround)
          this.skillArt.wave(this.x + this.facing * 70, this.y, now, 0.7, true);
        if (event.skill === "bloom")
          this.skillArt.wave(this.x, this.y - 28, now, 0.8, false);
      }
      if (event.type === "prepare") {
        this.lastMove = event.skill;
        this.lastMoveAt = now;
        if (move.kind === "guard") app.sfx.play("ui", 760);
        else if (move.kind === "attack" || isSkill(event.skill)) {
          if (isInTown(this.x) && this.town) {
            const aggEvents = this.town.registerAttackSwing(this.x, this.y, app.save);
            if (aggEvents.length > 0) this.applyTownCombatEvents(aggEvents);
          }
          if (move.kind === "attack") {
            this.attackAt = now;
            this.attackStyle = event.skill === "slash2" ? 1 : 0;
            if (event.skill === "pogo")
              this.skillArt.pogo(this.x, this.y, now, this.facing);
            if (now - this.dashAt >= 0.08 && now - this.dashAt < 0.42) {
              this.dashLungeAt = now;
              this.vx = this.facing * Math.max(Math.abs(this.vx), 370);
              this.effects.burst(this.x, this.y - 26, now, "dash", app.reduced);
            }
            if (now < this.riposteUntil) {
              const waveId = `riposte-${++this.projSerial}`;
              this.riposteSwingAt = now;
              this.riposteSwingId = waveId;
              this.riposteUntil = -999;
              this.projectiles.push({
                id: waveId,
                x: this.x + this.facing * 26,
                y: this.y - 30,
                vx: this.facing * 720,
                vy: 0,
                radius: 26,
                born: now,
                life: 0.36,
                reflected: true,
                crescent: true,
                pierce: true,
                armorBreak: true,
                facing: this.facing,
                damage: 1 + this.stats.riposteBonus,
                color: 0xffe48a,
                hitIds: [],
              });
              this.skillArt.wave(
                this.x + this.facing * 38,
                this.y - 30,
                now,
                0.85,
                false,
              );
            }
            app.sfx.play(event.skill === "slash3" ? "heavySlash" : "slash");
          } else {
            app.sfx.play("slash");
          }
        } else {
          app.sfx.play("slash");
        }
      }
      if (!isSkill(event.skill)) continue;
      this.skillArt.event(
        event as SkillEvent<SkillId>,
        this.x,
        this.y,
        now,
        this.facing,
      );
      if (event.type === "release") app.sfx.play("heavySlash");
      if (event.type === "recovery") app.sfx.play("ui", 370);
    }
    if (skillStep.blink) {
      const fromX = this.x,
        fromY = this.y;
      const inOutB = isInOutland(this.x);
      const townBoundsBlink =
        this.town && (isInTown(this.x) || this.town.plane !== "exterior")
          ? this.town.getBounds(!!app.save.town?.gateOpened)
          : null;
      let x = Phaser.Math.Clamp(
        this.x + skillStep.blink.dx,
        inOutB
          ? OUTLAND_ORIGIN_X + 36
          : townBoundsBlink
            ? townBoundsBlink.minX
            : app.save.town?.gateOpened
              ? TOWN_MIN_X + 42
              : 108,
        inOutB
          ? OUTLAND_MAX_X - 36
          : townBoundsBlink
            ? townBoundsBlink.maxX
            : WORLD_WIDTH - 40,
      );
      const arena = this.arena;
      if (arena) x = Phaser.Math.Clamp(x, arena.left + 15, arena.right - 15);
      const seal = this.encounterSeal();
      if (seal) x = Phaser.Math.Clamp(x, seal.left, seal.right);
      // A closed gate stops a blink like any other step.
      if (!inOutB) {
        for (const room of rooms) {
          const roomIndex = rooms.indexOf(room);
          const gate = room.gate - 15;
          if (!gateOpen(roomIndex) && fromX <= gate && x > gate) {
            x = gate;
            this.notifyClosedGate(roomIndex, now);
          }
        }
      }
      this.x = x;
      if (skillStep.blink.dy) {
        this.y += skillStep.blink.dy;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
      }
      this.vx = 0;
      this.vy = 0;
      this.blinkAt = now;
      this.blinkFrom.x = fromX;
      this.blinkFrom.y = fromY;
      this.skillArt.blink(
        fromX,
        fromY,
        this.x,
        this.y,
        now,
        this.skills.active?.skill === "branch2",
      );
      this.skillArt.flash(now, 0.8);
      this.effects.burst(fromX, fromY - 25, now, "dash", app.reduced);
      this.punch(0.05);
      app.sfx.play("dash");
    }
    if (this.skills.active) this.facing = this.skills.active.facing;
    platforms.forEach((p) => {
      p.prevY = p.y;
      if (p.moving && now > (p.frozen ?? 0)) {
        p.motionTime = (p.motionTime ?? 0) + dt;
        p.y =
          p.baseY! +
          (Math.sin(p.motionTime * 0.8 + p.phase!) - Math.sin(p.phase!)) *
            (p.amplitude ?? 20);
      }
    });
    const stepPlatforms = this.activePlatforms();
    if (this.onGround && this.groundIndex >= 0) {
      const p = stepPlatforms[this.groundIndex];
      if (p) this.y += p.y - (p.prevY ?? p.y);
    }
    const moving = this.skills.active
      ? MOVES[this.skills.active.skill]
      : undefined;
    // A sword swing never stops a jump; a skill does until its hit lands.
    const canJump =
      !moving || moving.kind === "attack" || this.skills.allows("jump");
    const inTownDrop = isInTown(this.x) || this.town?.plane !== "exterior";
    const groundPlat = stepPlatforms[this.groundIndex];
    const canDropThrough = inTownDrop
      ? !!(groundPlat as TownPlatform | undefined)?.oneWay
      : isInOutland(this.x)
        ? groundPlat?.y === OUTLAND_B1_Y &&
          !(this.x >= OUTLAND_SHAFT.left && this.x <= OUTLAND_SHAFT.right)
          ? false
          : this.y < outlandFloorAt(this.x, this.y) - 10
        : this.y < GROUND_Y - 10;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      this.pressed("SPACE") &&
      canJump
    ) {
      if (moving?.kind === "skill") this.skills.cancel();
      if (
        (this.down("S") || this.down("DOWN")) &&
        this.onGround &&
        canDropThrough
      ) {
        this.dropIndex = this.groundIndex;
        this.dropUntil = now + 0.25;
        this.onGround = false;
        this.groundIndex = -1;
        this.vy = 80;
        this.y += 5;
        this.lastGround = -999;
        this.jumpAt = -999;
      } else this.jumpAt = now;
    }
    if (snared && (this.pressed("SPACE") || this.pressed("SHIFT"))) {
      this.snareStruggleAt = now;
      this.snaredUntil -= 0.38;
      this.effects.burst(this.x, this.y - 26, now, "hit", app.reduced);
      app.sfx.play("ui", 620);
      if (this.snaredUntil <= now) {
        this.snaredUntil = -999;
        this.snareBreakUntil = now + 0.35;
        this.snareBreakAt = now;
        this.spawnFloatText(t("float.chainFree"), this.x, this.y - 76, "#e8bdff");
      } else {
        this.spawnFloatText(t("float.chainStruggle"), this.x, this.y - 68, "#d49eff");
      }
    }
    if (
      !locked &&
      !stunned &&
      !frozen &&
      !this.skillPose &&
      this.pressed("V") &&
      now - this.healAt > 0.7
    ) {
      if (this.town?.isWestAssassinActive()) {
        toast(t("toast.healBlocked"));
      } else if (this.hp >= this.maxHp) {
        toast(t("toast.hpFull"));
      } else if (this.energy < 45) {
        if ((app.save.town?.portableAleFlask ?? 0) > 0 && !isInTown(this.x)) {
          app.save.town!.portableAleFlask -= 1;
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.energy = 100;
          this.healAt = now;
          this.effects.burst(this.x, this.y - 32, now, "awaken", app.reduced);
          this.spawnFloatText(t("float.aleFlaskHeal"), this.x, this.y - 72, "#f3cf7a");
          app.sfx.play("heal");
          toast(t("toast.aleFlaskUsed"));
          persist();
          render();
        } else {
          toast(t("toast.healNeedEnergy"));
        }
      } else {
        this.energy -= 45;
        this.hp = Math.min(this.maxHp, this.hp + 1);
        this.healAt = now;
        this.skillSpentAt = now;
        this.effects.burst(this.x, this.y - 32, now, "awaken", app.reduced);
        this.spawnFloatText("+1 ♥", this.x, this.y - 72, "#9ef5c8");
        app.sfx.play("heal");
        render();
      }
    }
    const move =
      locked || snared || stunned || frozen || deflected
        ? 0
        : Number(this.down("D") || this.down("RIGHT")) -
          Number(this.down("A") || this.down("LEFT"));
    if (this.onGround && now - this.dashAt > 0.3) {
      if (
        move &&
        move !== this.facing &&
        Math.abs(this.vx) > 70 &&
        now - this.attackAt > 0.23
      )
        this.turnAt = now;
      if (!move && this.previousMove && Math.abs(this.vx) > 100)
        this.brakeAt = now;
    }
    this.previousMove = move;
    if (move && !this.skills.active && now - this.attackAt > 0.23)
      this.facing = move;
    if (
      !locked &&
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      this.pressed("SHIFT")
    )
      this.dashInputAt = now;
    const stats = this.stats;
    if (
      !snared &&
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.dashInputAt < 0.2 &&
      now - this.dashAt > stats.dashCooldown &&
      this.skills.allows("dash")
    ) {
      this.skills.cancel();
      this.dashInputAt = -999;
      this.dashAt = now;
      this.effects.burst(this.x, this.y - 25, now, "dash", app.reduced);
      app.sfx.play("dash");
    }
    const dash = !locked && !snared && dashing;
    if (dash && isInTown(this.x) && this.town) {
      const winEv = this.town.tryDashWindowBreak(this.x, this.y, app.save);
      if (winEv && winEv.type === "windowShatter") {
        this.x = winEv.x;
        this.y = winEv.y;
        app.save.town = { ...(app.save.town ?? defaultTownSave()), plane: winEv.targetPlane };
        this.safe = { x: winEv.x, y: winEv.y };
        this.applyOutlandBounds(true);
        this.effects.burst(winEv.windowX, winEv.y - 36, now, "hit", app.reduced);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(160, 0.008);
        app.sfx.play("shieldBreak");
        const breakKey =
          winEv.building === "tavern"
            ? winEv.targetPlane === "tavern"
              ? "toast.windowBreakTavernIn"
              : "toast.windowBreakTavernOut"
            : winEv.targetPlane === "manor"
              ? "toast.windowBreak"
              : "toast.windowBreakManorOut";
        toast(t(breakKey));
        persist();
        render();
      }
    }
    if (this.wasDashing && !dash) {
      this.postDashUntil = now + 1.2;
      if (stats.dashBurst) this.pulseWaveDamage(this.x, this.y, 135, now);
    }
    this.wasDashing = dash;
    const inCombat = this.inEncounter || !!this.arena;
    const baseWind = inCombat
      ? { x: 0, lift: 0, zone: undefined }
      : sampleWind(this.x, this.y, now, this.windTurns);
    const updraft = sampleChimeUpdrafts(
      this.chimeUpdrafts,
      this.x,
      this.y,
      now,
    );
    const starDraft = inCombat
      ? { lift: 0, active: false }
      : sampleElvenStarDraft(this.x, this.y);
    const wind = {
      x: baseWind.x,
      lift: baseWind.lift + updraft.lift + starDraft.lift,
      zone: baseWind.zone,
    };
    if (!inCombat && wind.zone?.lift && wind.zone.lift > 1000) {
      if (this.windRide?.id !== wind.zone.id)
        this.windRide = { id: wind.zone.id, y: this.y };
      this.windRide.y = Math.max(this.windRide.y, this.y);
      if (this.windRide.y - this.y >= 160)
        this.recordTrial(Math.floor(this.x / ROOM_WIDTH), "rise");
    } else this.windRide = null;
    const localFloorY = isInOutland(this.x)
      ? this.y >= 1520
        ? OUTLAND_B2_Y
        : OUTLAND_B1_Y
      : isInTown(this.x)
        ? townGroundYAt(this.x)
        : GROUND_Y;
    const resistingWind = this.down("S") || this.down("DOWN");
    if (
      this.onGround &&
      this.y < localFloorY - 40 &&
      Math.abs(this.vx) < 25 &&
      resistingWind &&
      !locked
    ) {
      if (this.downHoldAt < 0) this.downHoldAt = now;
    } else {
      this.downHoldAt = -1;
    }
    const windDrift =
      !this.onGround && !resistingWind ? wind.x * stats.windGlideMultiplier : 0;
    const streakActive =
      this.killStreak >= 3 && now - this.lastKillAt < stats.streakDuration;
    const streakBonus = streakActive ? stats.streakMoveBonus : 1;
    const boost = now < this.speedBoostUntil ? 1.22 : 1;
    const chillScale = now < this.chilledUntil ? 0.7 : 1;
    const targetSpeed =
      move * (this.down("C") ? 115 : 285 * streakBonus * boost) * chillScale +
      windDrift;
    if (wind.zone) {
      const legacyWindZh =
        "风的手记：跳起借蒲苇上升风登高；花信风延长顺风跳跃。按住 S / ↓ 收身下降；Tab 查看可选的风之邀约。";
      const encodedWind = encodeLog("wind.guideToast");
      const entryText = t("wind.guideToast");
      if (
        !app.save.logs.includes(encodedWind) &&
        !app.save.logs.includes(legacyWindZh) &&
        !app.save.logs.includes(entryText)
      ) {
        app.save.logs.push(encodedWind);
        toast(entryText);
        persist();
      }
    }
    this.vx = locked
      ? this.doll.drag(this.vx, dt, this.onGround)
      : snared || stunned || frozen
        ? this.vx * Math.exp(-dt * 18)
        : now < this.shoveUntil
          ? this.shoveVx
          : deflected
            ? this.vx * Math.exp(-dt * 9)
            : dash
              ? this.facing * 760
              : this.vx +
                Phaser.Math.Clamp(targetSpeed - this.vx, -3200 * dt, 3200 * dt);
    if (!locked && !stunned && !frozen && !snared && now - this.jumpAt < 0.16) {
      if (this.onGround || now - this.lastGround < 0.15) {
        this.effects.burst(this.x, this.y, now, "jump", app.reduced);
        this.launchAt = now;
        this.vy = -540;
        this.jumpCuttable = true;
        this.onGround = false;
        this.lastGround = -999;
        this.jumpAt = -999;
        app.sfx.play("jump");
      } else if (this.wallContact && !snared) {
        const pushDir = -this.wallContact.side;
        this.vx = pushDir * 340;
        this.vy = -510;
        this.facing = pushDir;
        this.jumpCuttable = true;
        this.onGround = false;
        this.groundIndex = -1;
        this.lastGround = -999;
        this.launchAt = now;
        this.jumpAt = -999;
        this.wallContact = undefined;
        this.effects.burst(this.x, this.y - 24, now, "jump", app.reduced);
        app.sfx.play("jump");
      } else if (this.airJumps > 0) {
        this.airJumps--;
        this.airJumpAt = now;
        this.launchAt = now;
        this.vy = stats.doubleJumpSpeed;
        this.jumpCuttable = true;
        this.jumpAt = -999;
        this.effects.burst(this.x, this.y, now, "jump", app.reduced);
        this.skillArt.wave(this.x, this.y, now, 0.45, false);
        app.sfx.play("doubleJump");
      }
    }
    if (
      !this.onGround &&
      this.jumpCuttable &&
      !this.down("SPACE") &&
      this.vy < -220 &&
      !dash &&
      !locked
    ) {
      this.vy *= Math.pow(0.24, dt * 8);
    }
    if (!locked && !stunned && !frozen && !deflected && this.pressed("T"))
      this.bindInputAt = now;
    if (
      !stunned &&
      !frozen &&
      !deflected &&
      now - this.bindInputAt < 0.2 &&
      now - this.bindAt > stats.bindCooldown &&
      this.skills.allows("bind")
    ) {
      this.bindInputAt = -999;
      this.skills.cancel();

      const bossCandidates = this.bosses
        .filter(
          (b) =>
            b.hp > 0 &&
            b.phase !== "sleep" &&
            Math.abs(b.x - this.x) < 330 &&
            Math.abs(b.y - this.y) < 160 &&
            (b.x - this.x) * this.facing >= -25,
        )
        .sort((a, b) => Math.abs(a.x - this.x) - Math.abs(b.x - this.x));
      let boss: DewGuardian | undefined;
      let shieldBefore = 0;
      if (this.energy >= stats.bindCost) {
        for (const cand of bossCandidates) {
          const prevShield = cand.shield ?? 0;
          if (bindGuardian(cand, now)) {
            boss = cand;
            shieldBefore = prevShield;
            break;
          }
        }
      }
      if (boss) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: boss.x, y: boss.y - 45 };
        this.effects.burst(boss.x, boss.y - 45, now, "bind", app.reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        if (
          stats.synergyRootQuake &&
          boss.hp > 0 &&
          hitGuardian(boss, now, true)
        ) {
          this.spawnFloatText(t("float.rootQuake"), boss.x, boss.y - 85, "#d0f0a8");
          this.finishBoss(boss, false);
        }
        app.sfx.play(shieldBefore > 0 ? "shieldBreak" : "bind");
        toast(
          shieldBefore > 1
            ? t("toast.bindMirrorLayer")
            : shieldBefore === 1
              ? t("toast.bindMirrorLast")
              : t("toast.bindBossOpen"),
        );
      } else if (
        this.princess &&
        this.princess.hp > 0 &&
        !["dialog", "defeated", "awaken", "blink"].includes(
          this.princess.phase,
        ) &&
        Math.abs(this.princess.x - this.x) < 320 &&
        Math.abs(this.princess.y - this.princess.lift - this.y) < 165 &&
        this.energy >= stats.bindCost
      ) {
        const pr = this.princess;
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: pr.x, y: pr.y - pr.lift - 45 };
        this.effects.burst(pr.x, pr.y - pr.lift - 45, now, "bind", app.reduced);
        cleanseVenomPools(this.venomPools, this.x, this.y, 260);
        const wasPrincessChanting = pr.phase === "chant";
        const bindEvents = bindElvenPrincess(pr, now, 1.8);
        const rootQuakeDmg = stats.synergyRootQuake ? 1 : 0;
        const br = hitElvenPrincess(pr, 2 + rootQuakeDmg, this.facing, now, {
          heavy: true,
        });
        this.handlePrincessEvents(pr, [...bindEvents, ...br.events], now);
        if (rootQuakeDmg > 0 && br.dealt > 0) {
          this.spawnFloatText(
            t("float.rootQuake"),
            pr.x,
            pr.y - pr.lift - 96,
            "#d0f0a8",
          );
        }
        const chantBroken = wasPrincessChanting || br.chantInterrupted;
        if (wasPrincessChanting) {
          this.spawnFloatText(
            t("float.chantBreak"),
            pr.x,
            pr.y - pr.lift - 76,
            "#ffe494",
          );
        }
        app.sfx.play(br.shieldBroken || chantBroken ? "shieldBreak" : "bind");
        toast(
          chantBroken
            ? t("toast.bindPrincessCast")
            : br.shieldBroken
              ? t("toast.bindPrincessShield")
              : t("toast.bindPrincess"),
        );
        if (br.defeated) this.onPrincessDefeated(pr, now);
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.bindThroughWindow(this.x, this.y)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        this.bindTarget = { x: -3960, y: TOWN_SECOND_Y - 34 };
        this.effects.burst(-3960, TOWN_SECOND_Y - 34, now, "bind", app.reduced);
        app.sfx.play("bind");
        toast(t("toast.bindClerk"));
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.tryYankSewerGrate(this.x, this.y, app.save)
      ) {
        this.energy -= stats.bindCost;
        this.bindAt = now;
        const grateY =
          this.town.plane === "manor" ? TOWN_MANOR_BASEMENT_Y : TOWN_SEWER_Y;
        this.bindTarget = { x: -3950, y: grateY };
        this.effects.burst(-3950, grateY, now, "bind", app.reduced);
        app.sfx.play("bind");
        toast(t("town.toast.grateYank"));
        persist();
      } else if (
        this.energy >= stats.bindCost &&
        isInTown(this.x) &&
        this.town?.hasActiveCombat()
      ) {
        const boundWanted = this.town.bindWantedUnit(
          this.x,
          this.y,
          this.facing >= 0 ? 1 : -1,
          stats.synergyRootQuake ? 1 : 0,
          app.save,
        );
        if (boundWanted) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: boundWanted.x, y: boundWanted.y };
          this.effects.burst(boundWanted.x, boundWanted.y, now, "bind", app.reduced);
          app.sfx.play("bind");
          this.spawnFloatText(t("float.vineBreak"), boundWanted.x, boundWanted.y - 42, "#d0f0a8");
          if (boundWanted.extraDealt > 0) {
            this.spawnFloatText(t("float.rootQuake"), boundWanted.x, boundWanted.y - 68, "#d0f0a8");
          }
          if (boundWanted.events.length > 0) {
            this.applyTownCombatEvents(boundWanted.events);
          }
          toast(t("toast.bindWanted", { label: boundWanted.label }));
        }
      } else if (
        this.morga &&
        this.morga.hp > 0 &&
        !["sleep", "defeated"].includes(this.morga.phase) &&
        Math.abs(this.morga.x - this.x) < 360 &&
        Math.abs(this.morga.y - this.y) < 190 &&
        this.energy >= stats.bindCost
      ) {
        if (this.morga.phase === "chain-broken") {
          toast(t("toast.morgaAlreadyBroken"));
        } else if (bindMorgaBoss(this.morga, now)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          this.bindTarget = { x: this.morga.x, y: this.morga.y - 68 };
          this.effects.burst(this.morga.x, this.morga.y - 68, now, "bind", app.reduced);
          app.sfx.play("bind");
          if (
            stats.synergyRootQuake &&
            this.morga.hp > 0 &&
            hitMorgaBoss(this.morga, 1, now)
          ) {
            this.spawnFloatText(
              t("float.rootQuake"),
              this.morga.x,
              this.morga.y - 104,
              "#a6f7ba",
            );
            if (this.morga.hp <= 0) this.onMorgaDefeated(this.morga, now);
          }
          toast(t("toast.morgaBind"));
        }
      } else {
        const targets = [
          ...this.enemies
            .filter((e) => e.hp > 0 && !e.dormant)
            .map((e) => ({
              x: e.x,
              y: e.y,
              enemy: e,
              platform: undefined as Platform | undefined,
            })),
          ...allPlatforms
            .filter((p) => p.moving)
            .map((p) => ({
              x: Phaser.Math.Clamp(this.x, p.x, p.x + p.w),
              y: p.y,
              enemy: undefined as Enemy | undefined,
              platform: p,
            })),
        ]
          .filter(
            (t) =>
              Math.abs(t.x - this.x) < 330 &&
              Math.abs(t.y - this.y) < 200 &&
              (t.x - this.x) * this.facing >= -25,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - this.x, a.y - this.y) -
              Math.hypot(b.x - this.x, b.y - this.y),
          );
        const nearbyVenom = this.venomPools.some(
          (p) => Math.hypot(p.x - this.x, p.y - this.y) < 260 + p.radius * 0.5,
        );
        if (this.energy >= stats.bindCost && (targets[0] || nearbyVenom)) {
          this.energy -= stats.bindCost;
          this.bindAt = now;
          const t = targets[0];
          const cleansed = cleanseVenomPools(
            this.venomPools,
            this.x,
            this.y,
            260,
          );
          let bindResisted = false;
          let witchAegisDeflected = false;
          if (t) {
            this.bindTarget = { x: t.x, y: t.y - 15 };
            this.effects.burst(t.x, t.y - 15, now, "bind", app.reduced);
            if (t.enemy) {
              if (isRiftWitch(t.enemy)) {
                const hitDir = t.enemy.x >= this.x ? 1 : -1;
                const aegis = resolveRiftWitchAegisHit(
                  t.enemy,
                  now,
                  hitDir,
                  true,
                );
                if (aegis === "deflected") {
                  witchAegisDeflected = true;
                  bindResisted = true;
                  this.triggerHeroDeflect(t.enemy, now);
                } else if (aegis === "shattered") {
                  app.sfx.play("shieldBreak");
                  this.effects.burst(
                    t.enemy.x,
                    t.enemy.y - 36,
                    now,
                    "defeat",
                    app.reduced,
                  );
                  this.spawnFloatText(
                    i18n.t("float.shieldStagger"),
                    t.enemy.x,
                    t.enemy.y - 84,
                    "#ffd280",
                  );
                  if (!app.reduced && app.preferences.shake)
                    this.cameras.main.shake(150, 0.0085);
                }
              }
              if (t.enemy.elite === "elf-shield") {
                t.enemy.elfShieldBrokenUntil = Math.max(
                  t.enemy.elfShieldBrokenUntil ?? 0,
                  now + 1.8,
                );
              }
              if (
                t.enemy.elite === "elf-chanter" &&
                t.enemy.phase === "windup" &&
                t.enemy.elfChantMode === "buff"
              ) {
                t.enemy.elfChantInterruptedUntil = now + 1.25;
                this.onChantInterrupted(t.enemy, now, this.facing);
                t.enemy.phase = "recover";
                t.enemy.phaseAt = now;
                t.enemy.warn = 0;
                t.enemy.cool = now + 1.4;
                t.enemy.token = false;
                resetEliteCombatState(t.enemy);
              }
              if (!witchAegisDeflected) {
                if (isMajorOrLegionElite(t.enemy.elite)) {
                  if (now < (t.enemy.bindReadyAt ?? -999)) {
                    bindResisted = true;
                    this.spawnFloatText(
                      i18n.t("float.bindResist"),
                      t.enemy.x,
                      t.enemy.y - 68,
                      "#c6e8a6",
                    );
                  } else {
                    t.enemy.bound = now + 2.0;
                    t.enemy.bindReadyAt = now + 4.5;
                  }
                } else {
                  t.enemy.bound = now + 3;
                }
                if (stats.synergyRootQuake && t.enemy.hp > 0) {
                  hurtCreature(t.enemy, now, this.facing, 12, true);
                  this.spawnFloatText(
                    i18n.t("float.rootQuakeBang"),
                    t.enemy.x,
                    t.enemy.y - 68,
                    "#d0f0a8",
                  );
                  if (t.enemy.hp <= 0) this.onEnemyDefeated(t.enemy, now);
                }
              }
            }
            if (t.platform) t.platform.frozen = now + 5;
          } else {
            this.bindTarget = { x: this.x + this.facing * 80, y: this.y - 10 };
            this.effects.burst(this.x, this.y - 12, now, "bind", app.reduced);
          }
          app.sfx.play("bind");
          if (cleansed > 0)
            this.spawnFloatText(i18n.t("float.cleansePool"), this.x, this.y - 72, "#a8f7dc");
          toast(
            t?.enemy
              ? witchAegisDeflected
                ? i18n.t("toast.bindWitch")
                : bindResisted
                  ? i18n.t("toast.bindEliteResist")
                  : isMajorOrLegionElite(t.enemy.elite)
                    ? i18n.t("toast.bindElite")
                    : i18n.t("toast.bindFoe")
              : t?.platform
                ? i18n.t("toast.bindPlatform")
                : i18n.t("toast.bindCleanse"),
          );
        } else {
          const resistingBoss = bossCandidates.find((b) => now < b.bindReadyAt);
          toast(
            this.energy < stats.bindCost
              ? i18n.t("toast.bindNoEnergy")
              : this.arena && resistingBoss
                ? i18n.t("toast.bindBossCd", { sec: Math.ceil(resistingBoss.bindReadyAt - now) })
                : i18n.t("toast.bindNeedTarget"),
          );
        }
      }
    }
    if (now - Math.max(this.bindAt, this.skillSpentAt) > 1.4) {
      const regenBase = streakActive ? stats.streakEnergyRate : 13;
      this.energy = Math.min(
        100,
        this.energy + dt * regenBase * stats.energyRegenMultiplier,
      );
    }
    const oldY = this.y;
    const dollArena = locked ? this.arena : undefined;
    const beforeSkillX = this.x;
    // Consume even the last partial substep when .26 falls between 120 Hz ticks.
    const skillMoving = Math.abs(skillStep.dx) > 1e-9;
    const inOutNow = isInOutland(this.x);
    const townActiveNow =
      !!this.town && (isInTown(this.x) || this.town.plane !== "exterior");
    const townBoundsNow = townActiveNow
      ? this.town.getBounds(!!app.save.town?.gateOpened)
      : null;
    this.x = Phaser.Math.Clamp(
      this.x + (skillMoving ? skillStep.dx : this.vx * dt),
      inOutNow
        ? OUTLAND_ORIGIN_X + 36
        : townBoundsNow
          ? townBoundsNow.minX
          : app.save.town?.gateOpened
            ? TOWN_MIN_X + 42
            : 108,
      inOutNow
        ? OUTLAND_MAX_X - 36
        : townBoundsNow
          ? townBoundsNow.maxX
          : WORLD_WIDTH - 40,
    );
    if (skillMoving)
      for (const boss of this.bosses)
        if (
          boss.hp > 0 &&
          !["sleep", "defeated"].includes(boss.phase) &&
          Math.abs(this.y - boss.y) < 95
        ) {
          if (beforeSkillX <= boss.x - 48 && this.x > boss.x - 48)
            this.x = boss.x - 48;
          if (beforeSkillX >= boss.x + 48 && this.x < boss.x + 48)
            this.x = boss.x + 48;
        }
    const arena = this.arena;
    let detectedWall: { side: -1 | 1; x: number } | undefined;
    if (!locked && arena) {
      if (this.x <= arena.left + 15) {
        this.x = arena.left + 15;
        if (move < 0) detectedWall = { side: -1, x: arena.left };
      } else if (this.x >= arena.right - 15) {
        this.x = arena.right - 15;
        if (move > 0) detectedWall = { side: 1, x: arena.right };
      }
    }
    if (dollArena) {
      const bounded = Phaser.Math.Clamp(
        this.x,
        dollArena.left + 15,
        dollArena.right - 15,
      );
      if (bounded !== this.x) {
        this.x = bounded;
        this.vx = this.doll.wall(this.vx);
      }
    }
    if (!inOutNow) {
      for (const room of rooms) {
        const roomIndex = rooms.indexOf(room);
        if (
          !gateOpen(roomIndex) &&
          previousX <= room.gate - 15 &&
          this.x > room.gate - 15 &&
          this.x > previousX
        ) {
          this.x = room.gate - 15;
          if (locked) this.vx = 0;
          if (move > 0) detectedWall = { side: 1, x: room.gate };
          this.notifyClosedGate(roomIndex, now);
        }
        if (
          skillMoving &&
          !gateOpen(roomIndex) &&
          previousX >= room.gate + 80 &&
          this.x < room.gate + 80
        )
          this.x = room.gate + 80;
      }
    }
    const seal = this.encounterSeal();
    if (seal) {
      const sealed = Phaser.Math.Clamp(this.x, seal.left, seal.right);
      if (sealed !== this.x) {
        this.x = sealed;
        this.vx = locked ? this.doll.wall(this.vx) : 0;
        if (sealed === seal.left && move < 0)
          detectedWall = { side: -1, x: seal.left - 15 };
        else if (sealed === seal.right && move > 0)
          detectedWall = { side: 1, x: seal.right + 15 };
      }
    }
    if (
      !dash &&
      !frozen &&
      now - this.dashAt >= 0.18 &&
      now - this.blinkAt >= 0.12
    ) {
      for (const fp of this.frostPillars) {
        if (fp.state !== "standing" || Math.abs(this.y - fp.y) >= 52) continue;
        const dist = this.x - fp.x;
        const minSep = 26;
        if (Math.abs(dist) < minSep) {
          const pushDir =
            dist === 0 ? (previousX <= fp.x ? -1 : 1) : Math.sign(dist);
          this.x = fp.x + pushDir * minSep;
          if (this.vx * pushDir < 0) this.vx = 0;
        }
      }
    }
    if (skillStep.launch !== null) {
      this.vy = skillStep.launch;
      this.jumpCuttable = false;
      this.onGround = false;
      this.groundIndex = -1;
      this.lastGround = -999;
      this.launchAt = now;
    }
    this.vy +=
      (dash
        ? 160
        : 1350 *
          skillStep.gravity *
          (this.vy > 0 ? stats.aerialFallScale : 1)) * dt;
    if (wind.lift > 0 && !locked && !dash && !this.onGround && !resistingWind) {
      // Preserve a fresh jump's upward momentum; wind only adds lift below its cruising speed.
      this.vy -= Math.min(wind.lift * dt, Math.max(0, this.vy + 310));
    }
    this.y += this.vy * dt;
    const wasGrounded = this.onGround;
    this.onGround = false;
    this.groundIndex = -1;
    if (this.vy >= 0) {
      let landing = -1;
      let landingY = 0;
      for (let i = 0; i < stepPlatforms.length; i++) {
        const p = stepPlatforms[i];
        if (i === this.dropIndex && now < this.dropUntil) continue;
        const py = p.slope || p.steps ? samplePlatformHeight(p, this.x) : p.y;
        const prevPy =
          p.slope || p.steps
            ? samplePlatformHeight(p, previousX)
            : (p.prevY ?? p.y);
        if (
          this.x + 13 > p.x &&
          this.x - 13 < p.x + p.w &&
          oldY <= Math.max(py, prevPy) + 9 &&
          this.y >= py
        ) {
          if (landing < 0 || py < landingY) {
            landing = i;
            landingY = py;
          }
        }
      }
      if (landing < 0 && wasGrounded && !locked && !dash) {
        const snapReach = Math.max(18, Math.abs(this.vx) * dt * 2.2 + 12);
        for (let i = 0; i < stepPlatforms.length; i++) {
          const p = stepPlatforms[i];
          if (i === this.dropIndex && now < this.dropUntil) continue;
          if (!p.slope && !p.steps) continue;
          if (this.x + 13 <= p.x || this.x - 13 >= p.x + p.w) continue;
          const py = samplePlatformHeight(p, this.x);
          if (py >= oldY - 8 && py <= Math.max(oldY, this.y) + snapReach) {
            if (landing < 0 || py < landingY) {
              landing = i;
              landingY = py;
            }
          }
        }
      }
      if (landing >= 0) {
        const p = stepPlatforms[landing];
        if (!wasGrounded && this.vy > 180)
          this.effects.burst(this.x, landingY, now, "land", app.reduced);
        if (!wasGrounded) this.landingSpeed = this.vy;
        this.y = landingY;
        const bounceVel = (p as TownPlatform).bounceVel;
        if (!locked && bounceVel && !(this.down("S") || this.down("DOWN"))) {
          this.vy = bounceVel;
          this.onGround = false;
          this.groundIndex = -1;
          this.airJumps = stats.maxAirJumps;
          this.lastGround = -999;
          this.town?.noteCanopyBounce();
          app.sfx.play("canopyBounce");
        } else {
          this.vy = locked ? this.doll.land(this.vy) : 0;
          this.onGround = this.vy >= 0;
          this.groundIndex = this.onGround ? landing : -1;
          this.lastGround = now;
          if (this.onGround) {
            this.airJumps = stats.maxAirJumps;
            if (isInTown(this.x) && this.town?.checkRoofChallenge(this.x, this.y, app.save)) {
              app.sfx.play("boon");
              toast(t("toast.roofDone"));
              persist();
            }
          }
          if (
            !locked &&
            !p.moving &&
            this.x > p.x + 36 &&
            this.x < p.x + p.w - 36
          )
            this.safe = { x: this.x, y: this.y };
        }
      }
    }
    if (isInTown(this.x) && this.town?.plane === "exterior") {
      const surfaceY = townGroundYAt(this.x);
      if (this.y > surfaceY + 12) {
        if (
          app.save.town?.manholeOpened &&
          this.x >= -3440 &&
          this.x <= -3260
        ) {
          this.x = -3350;
          this.vx *= 0.25;
          this.y = Math.max(this.y, TOWN_STREET_Y + 18);
          this.safe = { x: -3350, y: TOWN_SEWER_Y };
          this.town.plane = "sewer";
          app.save.town = { ...(app.save.town ?? defaultTownSave()), plane: "sewer" };
          this.applyOutlandBounds(true);
          app.sfx.play("gateCreak");
          toast(t("town.toast.manholeJump"));
          persist();
          render();
        } else {
          this.y = surfaceY;
          this.vy = 0;
          this.onGround = true;
        }
      }
    }
    if (inOutNow) {
      for (const slab of outlandDividerSlabs) {
        if (this.x + 12 > slab.left && this.x - 12 < slab.right) {
          if (this.vy >= 0 && oldY <= slab.top + 9 && this.y >= slab.top) {
            this.y = slab.top;
            this.vy = 0;
            this.onGround = true;
            this.lastGround = now;
            this.airJumps = stats.maxAirJumps;
          }
          if (this.vy < 0 && oldY - 54 >= slab.bottom && this.y - 54 < slab.bottom) {
            this.y = slab.bottom + 54;
            this.vy = 20;
          }
        }
        if (this.y - 44 < slab.bottom && this.y > slab.top + 28) {
          if (previousX <= slab.left - 13 && this.x > slab.left - 13) {
            this.x = slab.left - 13;
          } else if (previousX >= slab.right + 13 && this.x < slab.right + 13) {
            this.x = slab.right + 13;
          }
        }
      }
      // Ascending Rift Elevator on B2 left after defeating Morga
      if (
        app.save.outlandSeal &&
        this.x >= OUTLAND_ELEVATOR.left &&
        this.x <= OUTLAND_ELEVATOR.right &&
        this.y > OUTLAND_B1_Y &&
        this.y <= OUTLAND_B2_Y + 10 &&
        now >= this.elevatorCooldownUntil
      ) {
        this.y = Math.max(OUTLAND_B1_Y, this.y - 540 * dt);
        this.vy = 0;
        this.onGround = false;
        this.groundIndex = -1;
        this.airJumps = stats.maxAirJumps;
        if (this.y <= OUTLAND_B1_Y + 1) {
          this.y = OUTLAND_B1_Y;
          this.onGround = true;
          this.elevatorCooldownUntil = now + 2.5;
          this.safe = { x: this.x, y: OUTLAND_B1_Y };
          app.sfx.play("boon");
          toast(t("toast.outlandLift"));
        }
      }
    }
    if (!this.onGround && !locked && !snared && !dash) {
      if (!detectedWall) {
        for (const p of this.activePlatforms()) {
          if (Math.abs(p.y - GROUND_Y) >= 4) continue;
          if (this.y <= p.y + 12 || this.y >= GROUND_Y + 260) continue;
          if (move > 0 && Math.abs(this.x - (p.x - 15)) <= 10) {
            this.x = Math.min(this.x, p.x - 15);
            detectedWall = { side: 1, x: p.x };
            break;
          }
          if (move < 0 && Math.abs(this.x - (p.x + p.w + 15)) <= 10) {
            this.x = Math.max(this.x, p.x + p.w + 15);
            detectedWall = { side: -1, x: p.x + p.w };
            break;
          }
        }
      }
      if (detectedWall && move === detectedWall.side && this.vy > 0) {
        this.wallContact = {
          side: detectedWall.side,
          x: detectedWall.x,
          slideSpeed: 135,
        };
        this.vy = Math.min(this.vy, 135);
      } else {
        this.wallContact = undefined;
      }
    } else {
      this.wallContact = undefined;
    }
    if (!locked) {
      for (const pad of springPads) {
        if (
          Math.abs(this.x - pad.x) < 38 &&
          Math.abs(this.y - pad.y) < 34 &&
          now - (this.springAt.get(pad.id) ?? -999) > 0.28
        ) {
          this.vy = -pad.power;
          this.jumpCuttable = false;
          this.onGround = false;
          this.groundIndex = -1;
          this.lastGround = -999;
          this.airJumps = stats.maxAirJumps;
          this.launchAt = now;
          this.springAt.set(pad.id, now);
          this.effects.burst(pad.x, pad.y - 10, now, "jump", app.reduced);
          this.skillArt.wave(pad.x, pad.y - 8, now, 0.7, false);
          this.spawnFloatText(t("float.springPad"), pad.x, pad.y - 54, "#b8f4df");
          app.sfx.play("spring");
          break;
        }
      }
    }
    const falling = this.skills.active;
    if (
      falling?.skill === "rise2" &&
      this.onGround &&
      this.slamFor !== falling.id
    ) {
      // The falling cut reaches the ground.
      this.slamFor = falling.id;
      this.skillArt.wave(this.x + this.facing * 20, this.y, now, 1, true);
      this.effects.burst(this.x, this.y, now, "land", app.reduced);
      sound(140);
      if (!app.reduced && app.preferences.shake) this.cameras.main.shake(140, 0.01);
      this.punch(0.05);
    }
    for (const hit of skillStep.hits) this.resolveSkillHit(hit);
    const fallFloor = isInOutland(this.x)
      ? OUTLAND_B2_Y + 190
      : isInTown(this.x) || this.town?.plane !== "exterior"
        ? TOWN_FLOOR_LIMIT_Y
        : GROUND_Y + 190;
    if (this.y > fallFloor) {
      if (this.clock < this.invulnUntil || this.clock - this.hurtAt < 1.5) {
        this.doll.reset();
        this.art.actor.reset();
        this.vx = 0;
        this.vy = 0;
        this.x = this.safe.x;
        this.y = this.safe.y;
        this.airJumps = this.stats.maxAirJumps;
        this.jumpCuttable = false;
        this.onGround = false;
        this.groundIndex = -1;
        this.spawnFloatText(t("float.windSave"), this.x, this.y - 68, "#b8f4df");
      } else {
        this.damage(true);
      }
    }
    this.stepBosses(now, dt);
    if (this.onGround && !dash)
      this.stride +=
        Math.abs(this.x - previousX) / (Math.abs(this.vx) > 180 ? 78 : 58);
    // What the creatures can read of the player this step.
    const swing = this.skills.active;
    const view = this.enemyView;
    view.x = this.x;
    view.y = this.y;
    view.vx = this.vx;
    view.onGround = this.onGround;
    view.hp = this.hp;
    view.attacking = !!swing && swing.phase !== "recovery";
    view.casting =
      swing && swing.phase === "anticipation" && isSkill(swing.skill)
        ? swing.id
        : undefined;
    view.snared = this.snared;
    view.frozen = this.frozen;
    view.chilled = this.chilled;
    view.parrying =
      !this.doll.state.active &&
      swing?.skill === "parry" &&
      swing.age < PARRY_WINDOW;
    view.facing = this.facing;
    this.tickEncounters(now);
    this.tickRespawns(now);
    if (
      this.town &&
      (isInTown(this.x) ||
        this.town.hasActiveCombat() ||
        this.town.etiquette.swordDrawn ||
        this.town.etiquette.leftHeldSec > 0)
    ) {
      const heroParryWhiffing =
        this.skills.active?.skill === "parry" &&
        this.skills.active.age >= WEST_ASSASSIN_PARRY_WINDOW;
      const townTick = this.town.stepAllSystems(
        dt,
        now,
        this.x,
        this.y,
        this.down("ATTACK"),
        this.attackAt,
        this.down("C"),
        this.down("S") || this.down("DOWN") || this.down("F"),
        app.save,
        this.freezePreviewAi,
        heroParryWhiffing,
      );
      if (townTick.etiquetteToast) {
        toast(townTick.etiquetteToast);
      }
      if (townTick.combatEvents.length > 0) {
        this.applyTownCombatEvents(townTick.combatEvents);
      }
      if (townTick.cellarEvents.length > 0) {
        this.applyTownCellarEvents(townTick.cellarEvents);
      }
      if (townTick.stealthEvents.length > 0) {
        this.applyTownStealthEvents(townTick.stealthEvents);
      }
      if (townTick.assistEvents.length > 0) {
        this.applyTownAssistEvents(townTick.assistEvents);
      }
      if (townTick.westAssassinEvents.length > 0) {
        this.applyWestAssassinEvents(townTick.westAssassinEvents, now);
      }
    }
    this.applyEliteAuras(now);
    const events: CreatureEvent[] = [];
    if (!this.freezePreviewAi) {
      coordinateCreatures(
        this.enemies.filter((e) => !e.dormant),
        now,
        view,
      );
      this.enemies.forEach((e) => {
        if (Math.abs(e.x - this.x) > 1300) {
          // Out of the fight: forget it and head home.
          resetEliteCombatState(e);
          if (e.phase !== "patrol") e.phase = "return";
          e.warn = 0;
          e.token = e.go = undefined;
          e.cool = Math.max(e.cool, now + 0.3);
          return;
        }
        const before = e.phase;
        const isKnightCleave =
          e.elite === "knight" && e.knightSkill === "cleave";
        const isFrostSlam =
          isFrostWarden(e) &&
          (e.frostSkill === "slam" || e.frostLastSkill === "slam");
        const wasHeroFrozen = this.frozen;
        const prevHurtAt = this.hurtAt;
        const hitConnected = stepCreature(e, now, dt, view, events);
        const parried =
          hitConnected &&
          this.damage(
            false,
            this.x - e.x,
            {
              kind: creatureTuning(e).flying ? "flying" : "ground",
              sourceX: e.x,
              sourceY: e.y,
              direction: e.attackDir,
              instance: `${e.id}:strike:${e.phaseAt}`,
            },
            !isFrostSlam,
            isKnightCleave || (isFrostSlam && wasHeroFrozen) ? 2 : 1,
          );
        if (
          hitConnected &&
          !parried &&
          isFrostWarden(e) &&
          this.hurtAt !== prevHurtAt
        ) {
          if (isFrostSlam && wasHeroFrozen) {
            this.frozenUntil = -999;
            this.freezeBreakAt = now;
            this.freezeImmuneUntil = now + 2.5;
            this.freezeStruggleCount = 0;
            this.spawnFloatText(t("float.iceCrush"), this.x, this.y - 88, "#ff9eb0");
          } else {
            this.applyHeroFrost(now);
          }
        }
        if (parried) {
          const parriedThunder = e.elite === "thunder" && !!e.thunderSlash;
          staggerCreature(e, now, e.x < this.x ? -1 : 1);
          if (isKnightCleave) {
            for (let wi = this.groundWaves.length - 1; wi >= 0; wi--) {
              if (this.groundWaves[wi].knight) this.groundWaves.splice(wi, 1);
            }
            if (now < this.snaredUntil) {
              this.snaredUntil = -999;
              this.snareBreakUntil = now + 0.8;
              this.energy = Math.min(100, this.energy + 15);
              this.effects.burst(this.x, this.y - 30, now, "awaken", app.reduced);
              this.spawnFloatText(t("float.chainCounter"), this.x, this.y - 82, "#f2d4ff");
            } else {
              this.energy = Math.min(100, this.energy + 12);
              this.spawnFloatText(t("float.knightParry"), e.x, e.y - 82, "#d88cff");
            }
            app.sfx.play("shieldBreak");
          } else if (parriedThunder) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.thunderParry"), e.x, e.y - 78, "#9ef6ff");
            app.sfx.play("shieldBreak");
          } else if (e.elite === "elf-shield") {
            e.elfShieldBrokenUntil = now + 2.0;
            e.elfBash = false;
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.shieldParry"), e.x, e.y - 78, "#9ef5c8");
            app.sfx.play("shieldBreak");
          } else if (e.elite === "rift-sword" || e.elite === "rift-saber") {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(
              e.elite === "rift-sword" ? t("float.riftParry") : t("float.iaiParry"),
              e.x,
              e.y - 80,
              e.elite === "rift-sword" ? "#d8a8ff" : "#ff8da8",
            );
            app.sfx.play("shieldBreak");
          } else if (isFrostWarden(e)) {
            this.energy = Math.min(100, this.energy + 10);
            this.spawnFloatText(t("float.frostParry"), e.x, e.y - 82, "#9ef6ff");
            app.sfx.play("shieldBreak");
          } else if (isChimeSylph(e)) {
            this.energy = Math.min(100, this.energy + 12);
            this.spawnFloatText(t("float.chimeParry"), e.x, e.y - 82, "#9efad4");
            app.sfx.play("shieldBreak");
          }
        }
        if (e.phase === "windup" && before !== "windup") {
          sound(creatureTuning(e).flying ? 330 : 210);
          if (creatureKind(e.type) === "stalker") app.sfx.play("blink");
        }
      });
    } else {
      this.stepPreviewLotusPose(now);
    }
    for (const bowl of stepCorpseCollisions(this.enemies, now)) {
      this.effects.burst(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        "hit",
        app.reduced,
        bowl.direction,
      );
      this.skillArt.impact(
        bowl.target.x,
        bowl.target.y - 24,
        now,
        bowl.direction,
        0.85,
      );
      if (bowl.result === "blocked") {
        app.sfx.play("shieldBreak");
      } else {
        app.sfx.play("hit");
        this.spawnFloatText(
          t("float.impact"),
          bowl.target.x,
          bowl.target.y - 64,
          "#ffe49c",
        );
        if (bowl.target.hp <= 0) this.onEnemyDefeated(bowl.target, now);
      }
    }
    for (const ev of events) {
      if (ev.kind === "projectile") {
        this.projectiles.push({
          id: `proj-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          damage: 1,
          color: 0x9ef5b9,
        });
        app.sfx.play("spit");
      } else if (ev.kind === "shockwave") {
        for (const dir of [-1, 1]) {
          this.groundWaves.push({
            id: `wave-${++this.projSerial}`,
            x: ev.x + dir * 24,
            y: ev.y,
            vx: dir * 340,
            radius: 26,
            height: 36,
            born: now,
            life: 0.95,
          });
        }
        this.effects.burst(ev.x, ev.y, now, "land", app.reduced);
        this.skillArt.wave(ev.x, ev.y, now, 0.9, true);
        app.sfx.play("bossSlam");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(150, 0.008);
      } else if (ev.kind === "explode") {
        if (!ev.enemy.mirageOf) {
          recordBestiary(app.save, creatureKind(ev.enemy.type));
          if (ev.enemy.elite) recordBestiary(app.save, `elite:${ev.enemy.elite}`);
        }
        if (ev.enemy.ambient) ev.enemy.respawnAt = now + 40;
        this.explodeAt(ev.x, ev.y, ev.radius, now, ev.enemy.id, true);
      } else if (ev.kind === "venom") {
        this.venomPools.push({
          id: `venom-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: 72,
          born: now,
          until: now + 4,
          lastTick: -999,
        });
      } else if (ev.kind === "mirage-split") {
        this.spawnMirageClone(ev.enemy, now);
      } else if (ev.kind === "thunder-charge") {
        app.sfx.play("thunderCharge");
      } else if (ev.kind === "thunder-slash") {
        app.sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          app.reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 20, now, 0.75, false);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(110, 0.006);
      } else if (ev.kind === "thunder-aftershock") {
        this.thunderBolts.push({
          id: `tbolt-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.42,
          end: now + 0.62,
          hit: false,
        });
      } else if (ev.kind === "lotus-charge") {
        app.sfx.play("lotusDraw");
      } else if (ev.kind === "lotus-shot") {
        this.projectiles.push({
          id: `lotus-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: ev.snipe ? 10 : 7,
          born: now,
          life: 2.2,
          lotus: true,
          snipe: ev.snipe,
          damage: 1,
          color: ev.snipe ? 0xff5a4f : 0xff7b66,
        });
        if (!ev.snipe || ev.enemy.lotusShotCount !== undefined)
          app.sfx.play("lotusShot");
      } else if (ev.kind === "lotus-mine") {
        this.lotusMines.push({
          id: `lmine-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.85,
          end: now + 1.15,
          hit: false,
        });
      } else if (ev.kind === "knight-snare-cast") {
        app.sfx.play("knightChain");
        this.knightSnares.push({
          id: `ksnare-${++this.projSerial}`,
          x: ev.targetX,
          y: ev.enemy.floor,
          radius: ev.radius,
          born: now,
          at: now + 0.62,
          end: now + 0.92,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "knight-cleave-charge") {
        app.sfx.play("knightCharge");
      } else if (ev.kind === "knight-cleave") {
        app.sfx.play("knightCleave");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 28, now, "hit", app.reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 20, now, 0.9, false);
        this.groundWaves.push({
          id: `kwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 460,
          radius: 34,
          height: 48,
          born: now,
          life: 0.9,
          color: 0xb774ff,
          knight: true,
        });
      } else if (ev.kind === "elf-shield-bash") {
        app.sfx.play("elfShieldClang");
      } else if (ev.kind === "elf-arrow") {
        this.projectiles.push({
          id: `earrow-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 7,
          born: now,
          life: 2.2,
          elfArrow: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x8ef5c8,
        });
        app.sfx.play("lotusShot");
      } else if (ev.kind === "elf-arrow-rain") {
        app.sfx.play("elfArrowRain");
        for (const tx of ev.targets) {
          this.elfHazards.push({
            id: `erain-${++this.projSerial}`,
            kind: "arrow-rain",
            x: tx,
            y: ev.y,
            radius: ev.radius,
            born: now,
            at: now + 0.68,
            end: now + 1.02,
            hit: false,
            sourceId: ev.enemy.id,
          });
        }
      } else if (ev.kind === "elf-chant-start") {
        app.sfx.play("elfChant");
      } else if (ev.kind === "elf-chant-buff") {
        const allies = this.enemies
          .filter(
            (a) =>
              a.id !== ev.enemy.id &&
              !a.dormant &&
              a.hp > 0 &&
              isElfLegion(a) &&
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) <= 480,
          )
          .sort(
            (a, b) =>
              Math.hypot(a.x - ev.enemy.x, a.y - ev.enemy.y) -
              Math.hypot(b.x - ev.enemy.x, b.y - ev.enemy.y),
          )
          .slice(0, 2);
        for (const a of allies) {
          a.wardShield = 1;
          a.elfBuffUntil = now + 3.5;
          if (!a.elfHealedOnce && a.hp < (a.maxHp ?? a.hp)) {
            const max = a.maxHp ?? a.hp;
            const heal = Math.max(2, Math.round(max * 0.2));
            a.hp = Math.min(max, a.hp + heal);
            a.elfHealedOnce = true;
            this.spawnFloatText(t("float.starHeal", { heal }), a.x, a.y - 72, "#ffe694");
          } else {
            this.spawnFloatText(t("float.starBuff"), a.x, a.y - 72, "#f3d67a");
          }
          this.effects.burst(a.x, a.y - 34, now, "collect", app.reduced);
        }
        app.sfx.play("boon");
      } else if (ev.kind === "elf-arcane-orb") {
        this.projectiles.push({
          id: `eorb-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 9,
          born: now,
          life: 3.2,
          arcaneOrb: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0xf3d67a,
        });
        app.sfx.play("spit");
      } else if (ev.kind === "elf-blade-enchant") {
        app.sfx.play("elfEnchant");
        const label =
          ev.enchant === "flame"
            ? t("float.flameEnchant")
            : ev.enchant === "frost"
              ? t("float.frostEnchant")
              : t("float.arcaneEnchant");
        const col =
          ev.enchant === "flame"
            ? "#ff9058"
            : ev.enchant === "frost"
              ? "#78dcff"
              : "#f3d67a";
        this.spawnFloatText(label, ev.x, ev.y - 60, col);
        this.effects.burst(ev.x, ev.y - 16, now, "collect", app.reduced);
      } else if (ev.kind === "elf-blade-wave") {
        const col =
          ev.enchant === "flame"
            ? 0xff7b42
            : ev.enchant === "frost"
              ? 0x78dcff
              : 0xf3d67a;
        if (ev.ground) {
          this.groundWaves.push({
            id: `ebwave-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            radius: 30,
            height: 42,
            born: now,
            life: 0.85,
            color: col,
          });
        } else {
          this.projectiles.push({
            id: `ebproj-${++this.projSerial}`,
            x: ev.x,
            y: ev.y,
            vx: ev.vx,
            vy: ev.vy,
            radius: 22,
            born: now,
            life: 1.5,
            elfBladeWave: true,
            enchant: ev.enchant,
            facing: Math.sign(ev.vx) || 1,
            sourceId: ev.enemy.id,
            damage: 1,
            color: col,
          });
        }
        app.sfx.play("heavySlash");
      } else if (ev.kind === "elf-flame-trail") {
        this.elfHazards.push({
          id: `eflame-${++this.projSerial}`,
          kind: "flame-trail",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now + 0.52,
          end: now + 1.0,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "elf-frost-pulse") {
        this.elfHazards.push({
          id: `efrost-${++this.projSerial}`,
          kind: "frost-pulse",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.45,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "rift-wave") {
        this.projectiles.push({
          id: `rwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: !ev.fast ? 18 : 22,
          born: now,
          life: !ev.fast ? 1.15 : 1.55,
          elfBladeWave: true,
          facing: Math.sign(ev.vx) || 1,
          sourceId: ev.enemy.id,
          damage: 1,
          color: !ev.fast ? 0xff4d73 : 0xa855f7,
        });
        app.sfx.play("heavySlash");
      } else if (ev.kind === "rift-iai") {
        app.sfx.play("thunderSlash");
        this.effects.burst(
          (ev.fromX + ev.toX) * 0.5,
          ev.y,
          now,
          "hit",
          app.reduced,
          Math.sign(ev.toX - ev.fromX) || 1,
        );
        this.skillArt.wave(ev.fromX, ev.y + 18, now, 0.85, false);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(95, 0.0055);
      } else if (ev.kind === "rift-leap-wave") {
        app.sfx.play("knightCleave");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(120, 0.0065);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", app.reduced, ev.dir);
        this.skillArt.wave(ev.x, ev.y - 16, now, 0.85, false);
        this.groundWaves.push({
          id: `rlwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 420,
          radius: 30,
          height: 44,
          born: now,
          life: 0.85,
          color: 0xf43f5e,
        });
      } else if (ev.kind === "rift-guard-counter") {
        const dir = ev.enemy.dir || 1;
        app.sfx.play("elfShieldClang");
        this.effects.burst(ev.x, ev.y, now, "hit", app.reduced, dir);
        this.spawnFloatText(t("float.riftCounter"), ev.x, ev.y - 46, "#d8a8ff");
      } else if (ev.kind === "witch-fireball") {
        app.sfx.play("lotusShot");
        this.effects.burst(
          ev.x,
          ev.y,
          now,
          "hit",
          app.reduced,
          Math.sign(ev.vx) || 1,
        );
        this.projectiles.push({
          id: `wfire-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 13,
          born: now,
          life: 3.2,
          damage: 1,
          fireball: true,
          color: 0xff8c42,
        });
      } else if (ev.kind === "witch-bind") {
        app.sfx.play("knightChain");
        this.witchHazards.push({
          id: `wbind-${++this.projSerial}`,
          kind: "witch-bind",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.55,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "witch-explosion") {
        app.sfx.play("explode");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(190, 0.011);
        this.witchHazards.push({
          id: `wexp-${++this.projSerial}`,
          kind: "witch-explosion",
          x: ev.x,
          y: ev.y,
          radius: ev.radius,
          born: now,
          at: now,
          end: now + 0.65,
          hit: false,
          sourceId: ev.enemy.id,
        });
      } else if (ev.kind === "frost-pillar-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        app.sfx.play("bossSlam");
        const created = spawnFrostPillars(
          this.frostPillars,
          ev.x,
          ev.y,
          ev.dir,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `fp-${++this.projSerial}`,
        );
        for (const fp of created) {
          this.effects.burst(fp.x, fp.y - 24, now, "hit", app.reduced);
        }
      } else if (ev.kind === "frost-slam-wave") {
        app.sfx.play("knightCleave");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(150, 0.008);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", app.reduced, ev.dir);
        this.groundWaves.push({
          id: `fwave-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.dir * 380,
          radius: 32,
          height: 46,
          born: now,
          life: 0.72,
          color: 0x7ee8ff,
          frostWave: true,
        });
        for (let fi = this.frostPillars.length - 1; fi >= 0; fi--) {
          const fp = this.frostPillars[fi];
          if (fp.state !== "standing" || Math.abs(fp.x - ev.x) > 360) continue;
          this.effects.burst(fp.x, fp.y - 28, now, "defeat", app.reduced);
          for (const wdir of [-1, 1] as const) {
            this.groundWaves.push({
              id: `fpwave-${++this.projSerial}`,
              x: fp.x + wdir * 16,
              y: fp.y,
              vx: wdir * 360,
              radius: 26,
              height: 42,
              born: now,
              life: 0.65,
              color: 0x7ee8ff,
              frostWave: true,
            });
          }
          this.frostPillars.splice(fi, 1);
        }
      } else if (ev.kind === "chime-bell-summon") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        app.sfx.play("bead", 880);
        const created = spawnChimeBells(
          this.chimeBells,
          ev.x,
          ev.floor,
          now,
          ev.enemy.id,
          sealBounds,
          () => `cb-${++this.projSerial}`,
        );
        for (const cb of created) {
          this.effects.burst(cb.x, cb.y, now, "collect", app.reduced);
        }
      } else if (ev.kind === "chime-wind-fan") {
        this.projectiles.push({
          id: `cwn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 10,
          born: now,
          life: 2.8,
          chimeNote: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9efad4,
        });
      } else if (ev.kind === "chime-updraft") {
        spawnChimeUpdraft(
          this.chimeUpdrafts,
          ev.x,
          ev.floor,
          now,
          () => `cu-${++this.projSerial}`,
        );
        this.effects.burst(ev.x, ev.floor - 28, now, "jump", app.reduced);
        app.sfx.play("jump");
      } else if (ev.kind === "chime-chord-burst") {
        app.sfx.play("bossSlam");
        this.effects.burst(ev.x, ev.y, now, "hit", app.reduced);
        this.skillArt.wave(ev.x, ev.y, now, 1.05, false);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(125, 0.007);
        const dist = Math.hypot(this.x - ev.x, this.y - 28 - ev.y);
        if (dist <= ev.radius) {
          const dir = this.x < ev.x ? -1 : 1;
          this.damage(
            false,
            dir,
            {
              kind: "flying",
              sourceX: ev.x,
              sourceY: ev.y,
              direction: dir,
              instance: `cchord:${ev.enemy.id}:${Math.floor(now * 100)}`,
            },
            false,
            1,
          );
        }
        const bursts = detonateHostileChimeBells(this.chimeBells, now);
        for (const b of bursts) {
          this.effects.burst(b.x, b.y, now, "hit", app.reduced);
          if (Math.hypot(this.x - b.x, this.y - 28 - b.y) <= b.radius) {
            const dir = this.x < b.x ? -1 : 1;
            this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: b.x,
                sourceY: b.y,
                direction: dir,
                instance: `cbellburst:${Math.floor(b.x)}:${Math.floor(now * 100)}`,
              },
              false,
              1,
            );
          }
        }
      } else if (ev.kind === "prism-mirror-deploy") {
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        app.sfx.play("bead", 940);
        const created = spawnPrismMirrors(
          this.prismMirrors,
          ev.x,
          ev.floor,
          ev.count,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
        for (const pm of created) {
          this.effects.burst(pm.x, pm.y, now, "collect", app.reduced);
        }
      } else if (ev.kind === "prism-needle") {
        this.projectiles.push({
          id: `pn-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: 8,
          born: now,
          life: 2.6,
          prismNeedle: true,
          sourceId: ev.enemy.id,
          damage: 1,
          color: 0x9ef4ff,
        });
      } else if (ev.kind === "prism-blink") {
        app.sfx.play("blink");
        this.effects.burst(ev.fromX, ev.y, now, "collect", app.reduced);
        this.effects.burst(ev.toX, ev.y, now, "collect", app.reduced);
        const sealBounds = this.encounterSeal() ?? {
          left: Math.max(20, ev.enemy.minX - 120),
          right: Math.min(WORLD_WIDTH - 20, ev.enemy.maxX + 120),
        };
        spawnPrismMirrors(
          this.prismMirrors,
          ev.fromX,
          ev.floor,
          1,
          now,
          ev.enemy.id,
          sealBounds,
          () => `pm-${++this.projSerial}`,
        );
      } else if (ev.kind === "prism-beam-fire") {
        const sourceMirrors = this.prismMirrors.filter(
          (m) => m.sourceId === ev.enemy.id && now < m.expiresAt,
        );
        const path = computePrismBeamPath(
          { x: ev.fromX, y: ev.fromY },
          sourceMirrors,
          { x: ev.targetX, y: ev.targetY },
        );
        if (path.hitsWeaver) {
          const double = path.reflectedCount >= 2;
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.36,
            kind: double ? "double-reflect" : "single-reflect",
          });
          for (const m of sourceMirrors) {
            if (m.state === "reflected") m.expiresAt = now + 0.35;
          }
          const e = ev.enemy;
          const dmg = double ? 4 : 2;
          const dir = Math.sign(e.x - this.x) || 1;
          for (let k = 0; k < dmg && e.hp > 0; k++) {
            hurtCreature(e, now, dir, k === 0 ? 45 : 10, true);
          }
          if (e.hp > 0) {
            overheatPrismWeaver(
              e,
              now,
              double ? PRISM_OVERHEAT_DOUBLE : PRISM_OVERHEAT_SINGLE,
              dir,
            );
          }
          this.effects.burst(e.x, e.y - 32, now, "hit", app.reduced, dir);
          this.skillArt.impact(e.x, e.y - 32, now, dir, 1);
          app.sfx.play("shieldBreak");
          if (!app.reduced) {
            this.hitPause = Math.max(this.hitPause, double ? 0.095 : 0.065);
            if (app.preferences.shake)
              this.cameras.main.shake(
                double ? 170 : 120,
                double ? 0.01 : 0.007,
              );
          }
          this.spawnFloatText(
            double ? t("float.doubleMirror") : t("float.singleMirror"),
            e.x,
            e.y - 88,
            "#ffe48a",
          );
          if (e.hp <= 0) this.onEnemyDefeated(e, now);
        } else {
          app.sfx.play("thunderSlash");
          this.prismBeams.push({
            id: `pbeam-${++this.projSerial}`,
            points: path.points,
            born: now,
            expiresAt: now + 0.28,
            kind: "hostile",
          });
          if (beamHitsPoint(path.points, this.x, this.y - 28, 28)) {
            const dir = this.x < ev.fromX ? -1 : 1;
            const parried = this.damage(
              false,
              dir,
              {
                kind: "flying",
                sourceX: ev.fromX,
                sourceY: ev.fromY,
                direction: dir,
                instance: `pbeam:${ev.enemy.id}:${Math.floor(now * 100)}`,
              },
              true,
              1,
            );
            if (parried) {
              const e = ev.enemy;
              this.prismBeams.push({
                id: `pbeam-parry-${++this.projSerial}`,
                points: [
                  { x: this.x, y: this.y - 28 },
                  { x: e.x, y: e.y - 32 },
                ],
                born: now,
                expiresAt: now + 0.34,
                kind: "parry-reflect",
              });
              const rdir = Math.sign(e.x - this.x) || 1;
              for (let k = 0; k < 2 && e.hp > 0; k++) {
                hurtCreature(e, now, rdir, k === 0 ? 40 : 10, true);
              }
              if (e.hp > 0) {
                overheatPrismWeaver(e, now, PRISM_PARRY_STAGGER, rdir);
              }
              this.energy = Math.min(100, this.energy + 15);
              app.sfx.play("shieldBreak");
              this.effects.burst(e.x, e.y - 32, now, "hit", app.reduced, rdir);
              this.spawnFloatText(t("float.laserParry"), e.x, e.y - 88, "#9ef8ff");
              if (e.hp <= 0) this.onEnemyDefeated(e, now);
            }
          }
        }
      } else if (ev.kind === "abyss-fireball" || ev.kind === "abyss-bolt") {
        const snipe = ev.kind === "abyss-bolt";
        this.projectiles.push({
          id: `abyss-${++this.projSerial}`,
          x: ev.x,
          y: ev.y,
          vx: ev.vx,
          vy: ev.vy,
          radius: snipe ? 10 : 9,
          born: now,
          life: snipe ? 2.4 : 2.8,
          sourceId: ev.enemy.id,
          damage: 1,
          color: snipe ? 0xf28aff : 0xff6e54,
        });
        app.sfx.play(snipe ? "heavySlash" : "spit");
      } else if (ev.kind === "abyss-magma-wave") {
        app.sfx.play("bossSlam");
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(155, 0.0085);
        this.effects.burst(ev.x, ev.y - 24, now, "hit", app.reduced, ev.dir);
        for (const wdir of [-1, 1] as const) {
          this.groundWaves.push({
            id: `awave-${++this.projSerial}`,
            x: ev.x + wdir * 18,
            y: ev.y,
            vx: wdir * 380,
            radius: 30,
            height: 46,
            born: now,
            life: 0.9,
            color: 0xff6e54,
          });
        }
      } else if (ev.kind === "abyss-prism-summon") {
        spawnAbyssPrism(this.abyssPrisms, {
          x: ev.x,
          y: ev.floor,
          clock: now,
          source: "forgemaster",
          ownerId: ev.enemy.id,
        });
        app.sfx.play("bead", 900);
        this.effects.burst(ev.x, ev.floor - 54, now, "collect", app.reduced);
        this.spawnFloatText(t("float.darkPrism"), ev.x, ev.floor - 92, "#ffb3f6");
      }
    }
    stepAbyssPrisms(this.abyssPrisms, now);
    this.stepPrincess(now, dt);
    this.stepCombatSystems(now, dt);
    this.stepWorldInteractions(now, dt, isInOutland(this.x), locked);
  }
