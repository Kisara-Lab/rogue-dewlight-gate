import type { BgmTrackId } from "./bgm.ts";
import { codexCrestSvg, codexSpecimenSvg } from "./codex-art.ts";
import {
  CODEX_CATEGORIES,
  codexCompletion,
  filterCodexEntries,
  type CodexCategoryId,
  type CodexEntry,
} from "./codex-data.ts";
import type { Save } from "./state.ts";

export interface CodexUiState {
  category: CodexCategoryId;
  selectedId: string;
  query: string;
  unlockedOnly: boolean;
  previewTrack: BgmTrackId | null;
  started: boolean;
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
): string {
  const act = entry.action;
  if (!act) return "";
  if (act.kind === "rematch") {
    return `<button class="btn primary codex-action-btn" data-rematch="${escapeHtml(act.target)}">⚔ ${escapeHtml(act.label)}</button>`;
  }
  if (act.kind === "warp") {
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
  const active =
    filtered.find((e) => e.id === state.selectedId) ??
    filtered[0] ??
    entries.find((e) => e.category === state.category) ??
    entries[0];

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
                  ? `<small class="codex-item-count">${item.unlocked ? `击破 ${item.count}` : "未记录"}</small>`
                  : item.owned
                    ? `<small class="codex-item-owned">✦ 已激活</small>`
                    : ""
              }
            </div>
            <strong>${escapeHtml(item.title)}</strong>
            <span class="codex-item-sub">${escapeHtml(item.subtitle)}</span>
          </button>`,
        )
        .join("")
    : `<div class="codex-empty"><strong>未找到匹配词条</strong><p>尝试输入「精灵国」「旧园丁」「招架」「霸体」或关闭「仅看已解锁」。</p></div>`;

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
        <small class="codex-block-label">原声歌词 · LYRICS</small>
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
        <small class="codex-block-label">博物志考据 · CHRONICLE</small>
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
            <span class="codex-tag-pill">${escapeHtml(active.tag)}${active.owned ? " · ✦ 已激活" : active.unlocked ? "" : " · 未记录"}</span>
            ${active.faction ? `<span class="codex-faction-pill">${escapeHtml(active.faction)}</span>` : ""}
          </div>
          <h3>${escapeHtml(active.title)}</h3>
          <p class="codex-subtitle">${escapeHtml(active.subtitle)}</p>
          ${active.count !== undefined ? `<small class="codex-tally">历史讨伐 / 遭遇记录：<strong>${active.count}</strong></small>` : ""}
          <div class="codex-detail-actions">${actionMarkup(active, escapeHtml)}</div>
        </div>
      </div>
      <div class="codex-stats">${statsHtml}</div>
      <section class="codex-block">
        <small class="codex-block-label">${isChronicle ? "卷宗提要 · SYNOPSIS" : "机制档案 · OVERVIEW"}</small>
        <p>${escapeHtml(active.summary)}</p>
      </section>
      ${chronicleHtml}
      <section class="codex-block codex-tactics ${active.unlocked ? "" : "is-locked"}">
        <small class="codex-block-label">${isChronicle ? "实地线索 · FIELD LEADS" : "克制与实战对策 · TACTICS"}</small>
        <p>${escapeHtml(active.tactics)}</p>
      </section>
      ${lyricsHtml}
      <blockquote class="codex-lore">
        <small class="codex-block-label">晨露手记 · FIELD NOTES</small>
        <p>${escapeHtml(active.lore)}</p>
        ${quoteHtml}
      </blockquote>
      ${
        relatedChips
          ? `<section class="codex-related"><small class="codex-block-label">关联索引 · CROSS REFERENCES</small><div class="codex-rel-list">${relatedChips}</div></section>`
          : ""
      }
    </article>`;
  }

  return {
    navHtml,
    detailHtml,
    activeId: active?.id ?? "",
    countText: state.query.trim()
      ? `全书检索命中 ${filtered.length} / ${entries.length}`
      : `本卷收录 ${filtered.length} 篇`,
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
      <small>${c.numeral}</small>
      <span>${c.title}</span>
    </button>`,
  ).join("");
  const breakdownHtml = comp.breakdown
    .map(
      (b) =>
        `<span title="${b.label}">${b.label} <b>${b.done}/${b.total}</b></span>`,
    )
    .join("");

  return `<div class="overlay codex-overlay">
    <section class="codex-shell" aria-label="晨露博物志 · 百科全书">
      <header class="codex-header">
        <div class="codex-title-wrap">
          ${codexCrestSvg()}
          <div>
            <div class="eyebrow">THE DEWBOUND ENCYCLOPEDIA · 晨露博物志</div>
            <h2>庭院全书与战术档案馆</h2>
          </div>
        </div>
        <div class="codex-progress">
          <div class="codex-progress-top">
            <span>全书探索收录</span>
            <strong>${comp.unlocked} / ${comp.total} · ${comp.pct}%</strong>
          </div>
          <div class="codex-progress-track"><i style="width:${comp.pct}%"></i></div>
          <div class="codex-breakdown">${breakdownHtml}</div>
        </div>
        <button class="iconbtn codex-close" data-action="close-codex" aria-label="合上博物志">✕</button>
      </header>
      <div class="codex-toolbar">
        <nav class="codex-cats" aria-label="百科卷宗">${tabsHtml}</nav>
        <div class="codex-filters">
          <div class="codex-search-wrap">
            <input id="codex-search" type="search" placeholder="全书搜索：精灵国 / 园丁 / 弹反 / 羁绊 / 曲名…" value="${escapeHtml(state.query)}" aria-label="搜索百科全书">
            <button class="codex-clear-btn" data-codex-clear="1" aria-label="清空搜索" ${state.query ? "" : "hidden"}>✕</button>
          </div>
          <button class="btn codex-toggle ${state.unlockedOnly ? "active" : ""}" data-codex-toggle="unlocked">${state.unlockedOnly ? "✓ 仅看已解锁" : "仅看已解锁"}</button>
        </div>
      </div>
      <div class="codex-body">
        <aside class="codex-sidebar">
          <div class="codex-list-meta">${body.countText}</div>
          <div class="codex-nav-list">${body.navHtml}</div>
        </aside>
        <main class="codex-detail">${body.detailHtml}</main>
      </div>
      <footer class="codex-footer">
        <span><kbd>↑ / ↓</kbd> 切换词条</span>
        <span><kbd>B</kbd> 或 <kbd>ESC</kbd> 合上博物志</span>
        <span class="codex-footer-right">共收录 ${entries.length} 篇实时数据档案</span>
      </footer>
    </section>
  </div>`;
}
