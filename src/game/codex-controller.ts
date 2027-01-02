import { computeBoonStats } from "../boons.ts";
import {
  buildCodexEntries,
  filterCodexEntries,
  type CodexCategoryId,
} from "../codex-data.ts";
import { renderCodexBody } from "../codex-ui.ts";
import { t } from "../i18n/index.ts";
import { app, render, syncBgm, travelCombatState } from "./app-state.ts";
import { escapeHtml, travelBlocked } from "./hud.ts";

export function codexState() {
  return {
    category: app.codexCategory,
    selectedId: app.codexSelectedId,
    query: app.codexQuery,
    unlockedOnly: app.codexUnlockedOnly,
    previewTrack: app.codexPreviewTrack,
    started: app.scene?.started ?? false,
    travelBlocked: travelBlocked(travelCombatState(app.scene)),
  };
}

export function codexDataSource() {
  return app.scene?.started ? app.save : (app.stored ?? app.save);
}

export function currentCodexEntries() {
  const src = codexDataSource();
  return buildCodexEntries(src, {
    started: app.scene?.started ?? false,
    previewTrack: app.codexPreviewTrack,
    maxAirJumps: computeBoonStats(src.boons).maxAirJumps,
  });
}

let codexReturnFocusSelector: string | null = null;

export function refreshCodexBody() {
  const shell = app.ui?.querySelector(".codex-shell");
  if (app.mode !== "codex" || !shell) return;
  const entries = currentCodexEntries();
  const state = codexState();
  const body = renderCodexBody(entries, state, escapeHtml);
  app.codexSelectedId = body.activeId;
  const nav = shell.querySelector(".codex-nav-list");
  const detail = shell.querySelector<HTMLElement>(".codex-detail");
  const meta = shell.querySelector(".codex-list-meta");
  const wasNavFocused = !!nav?.contains(document.activeElement);
  const followedRelated = detail?.contains(document.activeElement) &&
    document.activeElement?.classList?.contains("codex-rel-chip");
  const focusedBgm = detail?.contains(document.activeElement)
    ? (document.activeElement as HTMLElement | null)?.closest<HTMLElement>(
        "[data-codex-bgm]",
      )?.dataset.codexBgm
    : undefined;
  const prevRenderedId = detail?.dataset?.codexActiveId ?? "";
  const detailScroll = detail?.scrollTop ?? 0;
  const toggleBtn = shell.querySelector<HTMLElement>(
    '[data-codex-toggle="unlocked"]',
  );
  const clearBtn = shell.querySelector<HTMLButtonElement>(".codex-clear-btn");
  if (nav) nav.innerHTML = body.navHtml;
  if (wasNavFocused || followedRelated) {
    nav?.querySelector<HTMLElement>(".codex-item.selected")?.focus({
      preventScroll: !followedRelated,
    });
  }
  if (detail) {
    detail.innerHTML = body.detailHtml;
    if (detail.dataset) detail.dataset.codexActiveId = body.activeId;
    detail.scrollTop = prevRenderedId === body.activeId ? detailScroll : 0;
    if (focusedBgm) {
      detail
        .querySelector<HTMLButtonElement>(
          `button[data-codex-bgm="${focusedBgm}"]`,
        )
        ?.focus({ preventScroll: true });
    }
  }
  if (meta) meta.textContent = body.countText;
  if (toggleBtn) {
    toggleBtn.classList.toggle("active", app.codexUnlockedOnly);
    toggleBtn.textContent = app.codexUnlockedOnly
      ? t("codex.ui.unlockedOnlyOn")
      : t("codex.ui.unlockedOnlyOff");
  }
  if (clearBtn) clearBtn.hidden = !app.codexQuery;
  shell.querySelectorAll<HTMLElement>(".codex-cat").forEach((btn) => {
    btn.classList.toggle(
      "active",
      !app.codexQuery.trim() && btn.dataset.codexCat === app.codexCategory,
    );
  });
}

export function openCodex(initialCategory?: CodexCategoryId, initialId?: string) {
  if (app.boonChoices || app.princessChoice || app.moonDeerDialog) return;
  if (app.mode !== "codex") {
    app.codexReturnMode = app.mode;
    if (app.mode === "title" || app.mode === "pause") {
      const action =
        typeof document !== "undefined"
          ? (document.activeElement as HTMLElement | null)
              ?.closest?.<HTMLElement>("[data-action]")
              ?.dataset?.action
          : undefined;
      codexReturnFocusSelector =
        action && /^[a-z0-9-]+$/.test(action)
          ? `button[data-action="${action}"]`
          : 'button[data-action="codex"]';
    } else {
      codexReturnFocusSelector = null;
    }
  }
  if (initialCategory) app.codexCategory = initialCategory;
  if (initialId) app.codexSelectedId = initialId;
  app.mode = "codex";
  app.scene?.clearInput();
  app.bgm.unlock();
  syncBgm(0);
  render();
}

export function closeCodex(forcePlay = false) {
  if (app.mode !== "codex" && !forcePlay) return;
  const restoreSelector = !forcePlay ? codexReturnFocusSelector : null;
  codexReturnFocusSelector = null;
  app.codexPreviewTrack = null;
  app.mode = forcePlay ? "play" : app.codexReturnMode;
  app.scene?.clearInput();
  syncBgm(0);
  render();
  if (restoreSelector && (app.mode === "title" || app.mode === "pause")) {
    app.ui
      ?.querySelector<HTMLElement>(restoreSelector)
      ?.focus?.({ preventScroll: true });
  }
}

export function stepCodexSelection(delta: number) {
  if (app.mode !== "codex") return;
  const entries = currentCodexEntries();
  const filtered = filterCodexEntries(entries, {
    category: app.codexCategory,
    query: app.codexQuery,
    unlockedOnly: app.codexUnlockedOnly,
  });
  if (!filtered.length) return;
  const idx = filtered.findIndex((e) => e.id === app.codexSelectedId);
  const nextIdx =
    (Math.max(0, idx) + delta + filtered.length) % filtered.length;
  app.codexSelectedId = filtered[nextIdx].id;
  refreshCodexBody();
  app.ui?.querySelector<HTMLElement>(".codex-item.selected")?.scrollIntoView({
    block: "nearest",
  });
}
