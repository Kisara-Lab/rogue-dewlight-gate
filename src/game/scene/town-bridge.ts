import type { JourneySceneContext } from "./scene-context.ts";
import { t, tScryLabel } from "../../i18n/index.ts";
import { GROUND_Y } from "../../level";
import { defaultTownSave } from "../../state";
import type { CellarEvent } from "../../town/cellar.ts";
import type { StealthEvent } from "../../town/stealth.ts";
import type { AssistEvent } from "../../town/vanguard-schedule.ts";
import type { TownCombatEvent } from "../../town/wanted.ts";
import { WEST_ASSASSIN_PARRY_WINDOW, type WestAssassinEvent } from "../../town/west-assassin.ts";
import { app, persist, syncBgm, toast } from "../app-state.ts";
import { openTownScryDialog } from "../town-modals.ts";
import { render } from "../ui-events.ts";

export function applyTownCombatEvents(this: JourneySceneContext, events: TownCombatEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        app.sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        const parried = this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
        if (parried && ev.projId) {
          const reflected = this.town.reflectProjectile(ev.projId);
          if (reflected && ev.projId.startsWith("tballista-")) {
            this.spawnFloatText(t("float.ballistaParry"), this.x, this.y - 84, "#ffe89c");
          }
        } else if (ev.projId) {
          this.town.consumeProjectile(ev.projId);
        } else if (parried && ev.instance) {
          const parryRes = this.town.parryUnit(ev.instance);
          if (parryRes) {
            this.effects.burst(parryRes.x, parryRes.y - 36, this.clock, "awaken", app.reduced);
            app.sfx.play("shieldBreak");
            this.spawnFloatText(t("float.townParry"), parryRes.x, parryRes.y - 86, "#ffe494");
            if (!app.reduced && app.preferences.shake) this.cameras.main.shake(145, 0.0075);
          }
        }
      } else if (ev.type === "ballistaDestroyed") {
        this.effects.burst(ev.x, ev.y, this.clock, "awaken", app.reduced);
        this.effects.burst(ev.x, ev.y, this.clock, "hit", app.reduced);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(210, 0.01);
        this.spawnFloatText(t("float.ballistaBreak"), ev.x, ev.y - 42, "#ffd98a");
        dirty = true;
      } else if (ev.type === "gateSlam") {
        app.save.town = { ...(app.save.town ?? defaultTownSave()), gateOpened: false };
        if (this.x < 108) {
          this.x = 108;
          if (this.safe.x < 108) this.safe = { x: 108, y: GROUND_Y };
          this.vx = Math.max(0, this.vx);
        }
        this.applyOutlandBounds(true);
        syncBgm(0);
        if (!app.reduced && app.preferences.shake) this.cameras.main.shake(170, 0.007);
        dirty = true;
      } else if (
        ev.type === "wantedEscalated" ||
        ev.type === "wantedCleared" ||
        ev.type === "captainRepelled"
      ) {
        dirty = true;
      } else if (ev.type === "duelWon") {
        if (ev.signetGranted) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
        }
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

export function applyWestAssassinEvents(this: JourneySceneContext, events: WestAssassinEvent[], now: number) {
    let dirty = false;
    let needsRender = false;
    for (const ev of events) {
      if (ev.type === "ambushStart") {
        app.sfx.play("thunderCharge");
        syncBgm(0);
        this.spawnFloatText(
          t("assassin.warn"),
          this.x,
          this.y - 84,
          "#ff6e8a",
        );
        toast(t("toast.westAssassinAppear"));
        dirty = true;
      } else if (ev.type === "delayHold") {
        app.sfx.play("lotusDraw");
        if (ev.lethal) {
          this.spawnFloatText(
            t("assassin.finalHold"),
            this.x,
            this.y - 88,
            "#ff486c",
          );
          needsRender = true;
        }
      } else if (ev.type === "feintFlash") {
        app.sfx.play("tone", 640);
        this.effects.burst(
          ev.x - ev.fakeDir * 110,
          ev.y - 34,
          now,
          "dash",
          app.reduced,
        );
      } else if (ev.type === "telegraph") {
        app.sfx.play("tone", ev.lethal ? 1320 : 1140);
      } else if (ev.type === "strike") {
        const guard = this.skills.active;
        const parried =
          !this.doll.state.active &&
          guard?.skill === "parry" &&
          guard.age < WEST_ASSASSIN_PARRY_WINDOW;
        if (parried) {
          this.parried(true);
          app.sfx.play("tone", 680 + ev.slashNo * 42);
          const parryNum = this.town.westAssassin.parryCount + 1;
          this.spawnFloatText(
            ev.slashNo === ev.total && parryNum === ev.total
              ? t("assassin.perfect20")
              : t("assassin.parryCount", { cur: parryNum, total: ev.total }),
            this.x,
            this.y - 82,
            "#ffe89c",
          );
          const retreatEv = this.town.recordWestAssassinSlash(true, app.save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            app.sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", app.reduced);
            toast(retreatEv.message);
            dirty = true;
          }
        } else {
          if (!ev.lethal && this.dewShield > 0) {
            this.dewShield -= 1;
            this.assassinHurtAt = now;
            this.skills.cancel();
            this.attackAt = -999;
            this.effects.burst(this.x, this.y - 30, now, "hit", app.reduced);
            app.sfx.play("shieldBreak");
            this.spawnFloatText(
              t("float.dewShieldBlock"),
              this.x,
              this.y - 80,
              "#a6f4e4",
            );
          } else if (now - this.assassinHurtAt >= 0.08) {
            this.skills.cancel();
            this.attackAt = -999;
            this.hp = Math.max(0, this.hp - ev.damage);
            this.assassinHurtAt = this.hurtAt = now;
            this.hitDirection = ev.dir;
            this.effects.burst(this.x, this.y - 30, now, "hurt", app.reduced);
            this.skillArt.impact(this.x, this.y - 32, now, ev.dir, 1);
            app.sfx.play("hurt");
            this.spawnFloatText(
              ev.lethal
                ? t("assassin.lethalHit")
                : ev.baitedWhiff
                  ? t("assassin.baitedHit")
                  : t("assassin.slashHit", { dmg: ev.damage, no: ev.slashNo, total: ev.total }),
              this.x,
              this.y - 80,
              ev.baitedWhiff || ev.lethal ? "#ff264e" : "#ff4a6a",
            );
            if (!app.reduced && app.preferences.shake) {
              this.cameras.main.shake(
                ev.baitedWhiff || ev.lethal ? 220 : 155,
                ev.baitedWhiff || ev.lethal ? 0.012 : 0.0085,
              );
            }
          }
          if (this.hp <= 0) {
            const slain = this.town.handleWestAssassinDefeat(app.save);
            this.x = slain.x;
            this.y = slain.y;
            this.facing = -1;
            this.hp = this.maxHp;
            this.energy = 100;
            this.vx = 0;
            this.vy = 0;
            this.onGround = true;
            this.groundIndex = -1;
            this.safe = { x: slain.x, y: slain.y };
            this.clearTransientCombat();
            this.hurtAt = -999;
            this.chilledUntil = -999;
            this.snaredUntil = -999;
            this.frozenUntil = -999;
            this.applyOutlandBounds(true);
            persist();
            syncBgm(0);
            toast(slain.message);
            render();
            return;
          }
          const retreatEv = this.town.recordWestAssassinSlash(false, app.save);
          needsRender = true;
          if (retreatEv && retreatEv.type === "retreat") {
            app.sfx.play("victory");
            this.effects.burst(this.x, this.y - 34, now, "awaken", app.reduced);
            toast(retreatEv.message);
            dirty = true;
          }
        }
      } else if (ev.type === "disengage") {
        toast(ev.message);
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    } else if (needsRender) {
      render();
    }
  }

export function applyTownCellarEvents(this: JourneySceneContext, events: CellarEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        app.sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "heroHit") {
        this.damage(
          false,
          ev.direction,
          {
            kind: "ground",
            sourceX: ev.x,
            sourceY: ev.y,
            direction: ev.direction,
            instance: ev.instance,
          },
          true,
          ev.damage,
        );
      } else if (ev.type === "cleared") {
        app.sfx.play("boon");
        toast(t("toast.cellarDone"));
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }

export function applyTownStealthEvents(this: JourneySceneContext, events: StealthEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        app.sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "suspicionAlarm") {
        app.sfx.play("bossWarn");
        dirty = true;
      } else if (ev.type === "scryComplete") {
        this.effects.burst(
          ev.spot.targetX,
          ev.spot.targetY,
          this.clock,
          "collect",
          app.reduced,
        );
        openTownScryDialog(ev.spot, ev.intelAdded);
        dirty = true;
      } else if (ev.type === "missingMirrorHint") {
        toast(t("town.toast.missingMirror", { spot: tScryLabel(ev.spot.id, ev.spot.label) }));
      }
    }
    if (dirty) {
      persist();
      syncBgm(0);
      render();
    }
  }

export function applyTownAssistEvents(this: JourneySceneContext, events: AssistEvent[]) {
    let dirty = false;
    for (const ev of events) {
      if (ev.type === "sfx") {
        app.sfx.play(ev.sfx);
      } else if (ev.type === "toast") {
        toast(ev.message);
      } else if (ev.type === "eastAssistWon") {
        app.sfx.play("boon");
        this.hp = Math.min(this.maxHp, this.hp + 1);
        toast(
          ev.signetGranted
            ? t("town.toast.eastAssistSignet", { coins: ev.coins, rep: ev.rep })
            : t("town.toast.eastAssist", { coins: ev.coins, rep: ev.rep }),
        );
        dirty = true;
      }
    }
    if (dirty) {
      persist();
      render();
    }
  }
