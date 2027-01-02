import type { BgmTrackId } from "./bgm.ts";
import { codexCrestSvg, codexSpecimenSvg } from "./codex-art.ts";
import {
  CODEX_CATEGORIES,
  codexCompletion,
  filterCodexEntries,
  type CodexCategoryId,
  type CodexEntry,
} from "./codex-data.ts";
import { renderWordNotes } from "./codex/word-notes.ts";
import { getLocale, t } from "./i18n/index.ts";
import type { Save } from "./state.ts";

export interface CodexUiState {
  category: CodexCategoryId;
  selectedId: string;
  query: string;
  unlockedOnly: boolean;
  previewTrack: BgmTrackId | null;
  started: boolean;
  travelBlocked?: boolean;
}

export interface CodexBodyMarkup {
  navHtml: string;
  detailHtml: string;
  activeId: string;
  countText: string;
}

function actionMarkup(
  entry: CodexEntry,
  escapeHtml: (s: string) => string,
  travelBlocked = false,
): string {
  const act = entry.action;
  if (!act) return "";
  if (act.kind === "rematch") {
    return `<button class="btn primary codex-action-btn" data-rematch="${escapeHtml(act.target)}">⚔ ${escapeHtml(act.label)}</button>`;
  }
  if (act.kind === "warp") {
    if (travelBlocked) {
      return `<button class="btn codex-action-btn" disabled>✦ ${escapeHtml(act.label)}</button>
        <span class="codex-warp-notice">${escapeHtml(t("toast.warpBlocked"))}</span>`;
    }
    return `<button class="btn primary codex-action-btn" data-warp="${escapeHtml(act.target)}">✦ ${escapeHtml(act.label)}</button>`;
  }
  if (act.kind === "preview-bgm" || act.kind === "stop-bgm") {
    return `<button class="btn ${act.kind === "stop-bgm" ? "active" : "primary"} codex-action-btn" data-codex-bgm="${escapeHtml(act.target)}">${act.kind === "stop-bgm" ? "❚❚ " : "♪ "}${escapeHtml(act.label)}</button>`;
  }
  return "";
}

export function renderCodexBody(
  entries: readonly CodexEntry[],
  state: CodexUiState,
  escapeHtml: (s: string) => string,
): CodexBodyMarkup {
  const filtered = filterCodexEntries(entries, {
    category: state.category,
    query: state.query,
    unlockedOnly: state.unlockedOnly,
  });
  const active = filtered.length
    ? (filtered.find((e) => e.id === state.selectedId) ?? filtered[0])
    : undefined;

  const navHtml = filtered.length
    ? filtered
        .map(
          (
            item,
          ) => `<button class="codex-item ${active?.id === item.id ? "selected" : ""} ${item.unlocked ? "" : "locked"} ${item.owned ? "owned" : ""}" data-codex-id="${escapeHtml(item.id)}" style="--accent:${item.accent}">
            <div class="codex-item-top">
              <span class="codex-item-tag">${escapeHtml(item.tag)}</span>
              ${
                item.count !== undefined
                  ? `<small class="codex-item-count">${escapeHtml(item.unlocked ? t("codex.ui.navDefeated", { count: item.count }) : t("codex.ui.navUnrecorded"))}</small>`
                  : item.owned
                    ? `<small class="codex-item-owned">${escapeHtml(t("codex.ui.navOwned"))}</small>`
                    : ""
              }
            </div>
            <strong>${escapeHtml(item.title)}</strong>
            <span class="codex-item-sub">${escapeHtml(item.subtitle)}</span>
          </button>`,
        )
        .join("")
    : `<div class="codex-empty"><strong>${escapeHtml(t("codex.ui.emptyTitle"))}</strong><p>${escapeHtml(t("codex.ui.emptyDesc"))}</p></div>`;

  let detailHtml = "";
  if (active) {
    const entryMap = new Map(entries.map((e) => [e.id, e]));
    const relatedChips = active.relatedIds
      .map((rid) => entryMap.get(rid))
      .filter((x): x is CodexEntry => !!x)
      .map(
        (rel) =>
          `<button class="codex-rel-chip" data-codex-id="${escapeHtml(rel.id)}" style="--accent:${rel.accent}">↗ ${escapeHtml(rel.title)}</button>`,
      )
      .join("");
    const statsHtml = active.stats
      .map(
        (st) => `<div class="codex-stat tone-${st.tone ?? "dew"}">
          <div class="codex-stat-row"><span>${escapeHtml(st.label)}</span><strong>${escapeHtml(st.value)}</strong></div>
          <div class="codex-stat-bar"><i style="width:${st.pct ?? 60}%"></i></div>
        </div>`,
      )
      .join("");
    const lyricsHtml = active.lyrics?.length
      ? `<section class="codex-block codex-lyrics">
        <small class="codex-block-label">${escapeHtml(t("codex.ui.blockLyrics"))}</small>
        <div class="codex-lyrics-flow">${active.lyrics
          .map(
            (stanza) =>
              `<p class="codex-stanza">${stanza.map(escapeHtml).join("<br>")}</p>`,
          )
          .join("")}</div>
      </section>`
      : "";
    const chronicleParagraphs = (active.chronicle ?? []).flatMap((p) =>
      p
        .split(/\n+/)
        .map((line) => line.trim())
        .filter(Boolean),
    );
    const chronicleHtml = chronicleParagraphs.length
      ? `<section class="codex-block codex-chronicle">
        <small class="codex-block-label">${escapeHtml(t("codex.ui.blockChronicle"))}</small>
        <div class="codex-chronicle-flow">${chronicleParagraphs
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join("")}</div>
      </section>`
      : "";
    const quoteHtml = active.quote
      ? `<div class="codex-quote-block">
        <p class="codex-quote-text">“${escapeHtml(active.quote.text)}”</p>
        <cite class="codex-quote-cite">—— ${escapeHtml(active.quote.source)}</cite>
      </div>`
      : "";
    const isChronicle = active.kind === "chronicle";
    detailHtml = `<article class="codex-detail-card" style="--accent:${active.accent}">
      <div class="codex-detail-hero">
        ${codexSpecimenSvg(active)}
        <div class="codex-detail-head">
          <div class="codex-tag-row">
            <span class="codex-tag-pill">${escapeHtml(active.tag)}${escapeHtml(active.owned ? t("codex.ui.tagOwned") : active.unlocked ? "" : t("codex.ui.tagUnrecorded"))}</span>
            ${active.faction ? `<span class="codex-faction-pill">${escapeHtml(active.faction)}</span>` : ""}
          </div>
          <h3>${escapeHtml(active.title)}</h3>
          <p class="codex-subtitle">${escapeHtml(active.subtitle)}</p>
          ${active.count !== undefined ? `<small class="codex-tally">${escapeHtml(t("codex.ui.tally"))}<strong>${active.count}</strong></small>` : ""}
          <div class="codex-detail-actions">${actionMarkup(active, escapeHtml, state.travelBlocked)}</div>
        </div>
      </div>
      <div class="codex-stats">${statsHtml}</div>
      <section class="codex-block">
        <small class="codex-block-label">${escapeHtml(t(isChronicle ? "codex.ui.blockSynopsis" : "codex.ui.blockOverview"))}</small>
        <p>${escapeHtml(active.summary)}</p>
      </section>
      ${renderWordNotes(active.id, getLocale(), escapeHtml)}
      ${chronicleHtml}
      <section class="codex-block codex-tactics ${active.unlocked ? "" : "is-locked"}">
        <small class="codex-block-label">${escapeHtml(t(isChronicle ? "codex.ui.blockFieldLeads" : "codex.ui.blockTactics"))}</small>
        <p>${escapeHtml(active.tactics)}</p>
      </section>
      ${lyricsHtml}
      <blockquote class="codex-lore">
        <small class="codex-block-label">${escapeHtml(t("codex.ui.blockLore"))}</small>
        <p>${escapeHtml(active.lore)}</p>
        ${quoteHtml}
      </blockquote>
      ${
        relatedChips
          ? `<section class="codex-related"><small class="codex-block-label">${escapeHtml(t("codex.ui.blockRelated"))}</small><div class="codex-rel-list">${relatedChips}</div></section>`
          : ""
      }
    </article>`;
  } else {
    detailHtml = `<div class="codex-empty codex-detail-empty"><strong>${escapeHtml(t("codex.ui.emptyDetailTitle"))}</strong><p>${escapeHtml(t("codex.ui.emptyDetailDesc"))}</p></div>`;
  }

  return {
    navHtml,
    detailHtml,
    activeId: active?.id ?? "",
    countText: state.query.trim()
      ? t("codex.ui.countSearch", { shown: filtered.length, total: entries.length })
      : t("codex.ui.countVolume", { shown: filtered.length }),
  };
}

export function renderCodexShell(
  save: Save,
  entries: readonly CodexEntry[],
  state: CodexUiState,
  escapeHtml: (s: string) => string,
): string {
  const comp = codexCompletion(save);
  const body = renderCodexBody(entries, state, escapeHtml);
  const tabsHtml = CODEX_CATEGORIES.map(
    (
      c,
    ) => `<button class="codex-cat ${!state.query.trim() && state.category === c.id ? "active" : ""}" data-codex-cat="${c.id}">
      <small>${escapeHtml(t(`codex.cat.${c.id}.num`))}</small>
      <span>${escapeHtml(t(`codex.cat.${c.id}.title`))}</span>
    </button>`,
  ).join("");
  const breakdownHtml = comp.breakdown
    .map(
      (b) =>
        `<span title="${escapeHtml(b.label)}">${escapeHtml(b.label)} <b>${b.done}/${b.total}</b></span>`,
    )
    .join("");

  return `<div class="overlay codex-overlay">
    <section class="codex-shell" aria-label="${escapeHtml(t("codex.ui.shellAria"))}">
      <header class="codex-header">
        <div class="codex-title-wrap">
          ${codexCrestSvg()}
          <div>
            <div class="eyebrow">${escapeHtml(t("codex.ui.eyebrow"))}</div>
            <h2>${escapeHtml(t("codex.ui.heading"))}</h2>
          </div>
        </div>
        <div class="codex-progress">
          <div class="codex-progress-top">
            <span>${escapeHtml(t("codex.ui.progressLabel"))}</span>
            <strong>${comp.unlocked} / ${comp.total} · ${comp.pct}%</strong>
          </div>
          <div class="codex-progress-track"><i style="width:${comp.pct}%"></i></div>
          <div class="codex-breakdown">${breakdownHtml}</div>
        </div>
        <button class="iconbtn codex-close" data-action="close-codex" aria-label="${escapeHtml(t("codex.ui.closeAria"))}">✕</button>
      </header>
      <div class="codex-toolbar">
        <nav class="codex-cats" aria-label="${escapeHtml(t("codex.ui.catsAria"))}">${tabsHtml}</nav>
        <div class="codex-filters">
          <div class="codex-search-wrap">
            <input id="codex-search" type="search" placeholder="${escapeHtml(t("codex.ui.searchPlaceholder"))}" value="${escapeHtml(state.query)}" aria-label="${escapeHtml(t("codex.ui.searchAria"))}">
            <button class="codex-clear-btn" data-codex-clear="1" aria-label="${escapeHtml(t("codex.ui.clearAria"))}" ${state.query ? "" : "hidden"}>✕</button>
          </div>
          <button class="btn codex-toggle ${state.unlockedOnly ? "active" : ""}" data-codex-toggle="unlocked">${escapeHtml(t(state.unlockedOnly ? "codex.ui.unlockedOnlyOn" : "codex.ui.unlockedOnlyOff"))}</button>
        </div>
      </div>
      <div class="codex-body">
        <aside class="codex-sidebar">
          <div class="codex-list-meta">${escapeHtml(body.countText)}</div>
          <div class="codex-nav-list">${body.navHtml}</div>
        </aside>
        <main class="codex-detail" data-codex-active-id="${escapeHtml(body.activeId)}">${body.detailHtml}</main>
      </div>
      <footer class="codex-footer">
        <span><kbd>↑ / ↓</kbd> ${escapeHtml(t("codex.ui.footerNav"))}</span>
        <span><kbd>B</kbd> ${escapeHtml(t("codex.ui.footerClose"))} <kbd>ESC</kbd> ${escapeHtml(t("codex.ui.footerCloseTail"))}</span>
        <span class="codex-footer-right">${escapeHtml(t("codex.ui.footerTotal", { total: entries.length }))}</span>
      </footer>
    </section>
  </div>`;
}
