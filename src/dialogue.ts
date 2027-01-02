import { localizeText } from "./i18n/localized-content.ts";
import { CAESAR_LOCALE, KATAKANA_LOCALE, MIRROR_LOCALE, PINYIN_LOCALE, type Locale } from "./i18n/types.ts";

/** Reusable zero-Phaser dialogue state machine with typewriter reveal and branching choices. */

export type DialogueMood =
  | "annoyed"
  | "smug"
  | "mocking"
  | "tsundere"
  | "panicked"
  | "neutral";

export type DialogueCue =
  | "enter"
  | "bind"
  | "complain"
  | "mock"
  | "mirror-scan"
  | "interest"
  | "bestow-mirror"
  | "sister-warn"
  | "vanish";

export interface DialogueChoice {
  id: string;
  label: string;
  hint?: string;
  nextId: string;
}

export interface DialogueNode {
  id: string;
  speaker: string;
  title: string;
  mood: DialogueMood;
  text: string;
  cue?: DialogueCue;
  choices?: readonly DialogueChoice[];
  nextId?: string | null;
}

export function localizeDialogue(nodes: DialogueNode[], locale: Locale): DialogueNode[] {
  if (locale === "en-US" || locale === "zh-CN" || locale === MIRROR_LOCALE) return nodes;
  const tx = (text: string) => localizeText(text, locale);
  return nodes.map((node) => ({
    ...node,
    speaker: tx(node.speaker),
    title: tx(node.title),
    text: tx(node.text),
    choices: node.choices?.map((choice) => ({
      ...choice,
      label: tx(choice.label),
      hint: choice.hint && tx(choice.hint),
    })),
  }));
}

export function dialogueRate(locale: Locale, ideographicRate: number): number {
  if (locale === KATAKANA_LOCALE) return ideographicRate * 1.6;
  if (locale === PINYIN_LOCALE) return ideographicRate * 3.5;
  if (locale === "en-US" || locale === CAESAR_LOCALE || locale === "fr-FR" || locale === "ang" || locale === "art-x-sivi") return ideographicRate * 2;
  return locale === "ko-KR" ? Math.round(ideographicRate * 1.3) : ideographicRate;
}

export interface DialogueState {
  nodes: readonly DialogueNode[];
  currentId: string;
  revealedChars: number;
  charAccumulator: number;
  chosenIds: string[];
  finished: boolean;
  skipped: boolean;
}

/** Create a fresh dialogue state starting at the first node. */
export function createDialogueState(nodes: readonly DialogueNode[]): DialogueState {
  if (!nodes.length) {
    return {
      nodes,
      currentId: "",
      revealedChars: 0,
      charAccumulator: 0,
      chosenIds: [],
      finished: true,
      skipped: false,
    };
  }
  return {
    nodes,
    currentId: nodes[0].id,
    revealedChars: 0,
    charAccumulator: 0,
    chosenIds: [],
    finished: false,
    skipped: false,
  };
}

/** Return the currently active dialogue node, if any. */
export function currentDialogueNode(state: DialogueState): DialogueNode | null {
  if (state.finished) return null;
  return state.nodes.find((n) => n.id === state.currentId) ?? null;
}

/** Whether the current line's typewriter reveal has reached the end. */
export function isLineFullyRevealed(state: DialogueState): boolean {
  const node = currentDialogueNode(state);
  if (!node) return true;
  return state.revealedChars >= node.text.length;
}

/** Advance typewriter reveal by dt seconds and report how many new characters appeared. */
export function stepDialogueTyping(
  state: DialogueState,
  dt: number,
  charsPerSec = 34,
): { state: DialogueState; newlyRevealedChars: number } {
  const node = currentDialogueNode(state);
  if (!node || state.finished || state.revealedChars >= node.text.length || dt <= 0) {
    return { state, newlyRevealedChars: 0 };
  }
  const acc = state.charAccumulator + dt * charsPerSec;
  const whole = Math.floor(acc);
  if (whole <= 0) {
    return {
      state: { ...state, charAccumulator: acc },
      newlyRevealedChars: 0,
    };
  }
  const nextChars = Math.min(node.text.length, state.revealedChars + whole);
  const newlyRevealedChars = nextChars - state.revealedChars;
  return {
    state: {
      ...state,
      revealedChars: nextChars,
      charAccumulator: nextChars >= node.text.length ? 0 : acc - whole,
    },
    newlyRevealedChars,
  };
}

/** Complete the active line on first press, or advance to the next node if already complete. */
export function advanceDialogue(state: DialogueState): DialogueState {
  const node = currentDialogueNode(state);
  if (!node || state.finished) return state;
  if (state.revealedChars < node.text.length) {
    return {
      ...state,
      revealedChars: node.text.length,
      charAccumulator: 0,
    };
  }
  if (node.choices && node.choices.length > 0) {
    return state;
  }
  if (!node.nextId) {
    return {
      ...state,
      finished: true,
    };
  }
  const target = state.nodes.find((n) => n.id === node.nextId);
  if (!target) {
    return {
      ...state,
      finished: true,
    };
  }
  return {
    ...state,
    currentId: target.id,
    revealedChars: 0,
    charAccumulator: 0,
  };
}

/** Apply an explicit choice selection when the active node presents branching options. */
export function selectDialogueChoice(
  state: DialogueState,
  choiceId: string,
): DialogueState {
  const node = currentDialogueNode(state);
  if (!node || state.finished || !node.choices?.length) return state;
  const choice = node.choices.find((c) => c.id === choiceId);
  if (!choice) return state;
  const target = state.nodes.find((n) => n.id === choice.nextId);
  if (!target) {
    return {
      ...state,
      chosenIds: [...state.chosenIds, choice.id],
      finished: true,
    };
  }
  return {
    ...state,
    currentId: target.id,
    revealedChars: 0,
    charAccumulator: 0,
    chosenIds: [...state.chosenIds, choice.id],
  };
}

/** Skip the remaining lines and conclude the dialogue cleanly. */
export function skipDialogue(state: DialogueState): DialogueState {
  if (state.finished) return state;
  return {
    ...state,
    finished: true,
    skipped: true,
  };
}
