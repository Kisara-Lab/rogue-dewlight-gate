import {
  CAESAR_LOCALE,
  detectBrowserLocale,
  languageTag,
  JINDAI_LOCALE,
  KATAKANA_LOCALE,
  MIRROR_LOCALE,
  PINYIN_LOCALE,
  PLAIN_LOCALE,
  SIVI_LOCALE,
  normalizeLocale,
  type Locale,
} from "./i18n/types.ts";
import { parsePreferences, PREFERENCES_STORAGE_KEY } from "./preferences.ts";

const BOOT_ERRORS = {
  [KATAKANA_LOCALE]: [
    "ヨミコミ エラー",
    "ゲームヲ ヨミコメマセンデシタ",
    "セツゾクヲ タシカメテ、ページヲ ヨミコミナオシテ クダサイ。",
    "ヨミコミナオス",
  ],
  [MIRROR_LOCALE]: [
    "资源加载异常",
    "游戏模块加载失败",
    "请检查网络连接或刷新页面重试，以获取最新游戏文件。",
    "刷新页面重试",
  ],
  [JINDAI_LOCALE]: [
    "本报临时告白",
    "本号未能开印",
    "请先看看网线通不通，再按下面的钮重载此页。",
    "再印一次",
  ],
  ang: [
    "Unspedig ingong",
    "Ne meahte se plega onginnan",
    "Fanda þæs nettes ond geopen þis leaf eft.",
    "Fanda eft",
  ],
  [CAESAR_LOCALE]: [
    "Rugjotm kxxux",
    "Iuarj tuz rugj znk mgsk",
    "Inkiq euax iuttkizout gtj xkrugj znk vgmk zu mkz znk rgzkyz mgsk lorky.",
    "Xkrugj gtj xkzxe",
  ],
  [PINYIN_LOCALE]: [
    "Zīyuán jiāzài yìcháng",
    "Yóuxì mókuài jiāzài shībài",
    "Qǐng jiǎnchá wǎngluò liánjiē huò shuāxīn yèmiàn chóngshì, yǐ huòqǔ zuìxīn yóuxì wénjiàn.",
    "Shuāxīn yèmiàn chóngshì",
  ],
  [PLAIN_LOCALE]: [
    "出了点事",
    "游戏没打开",
    "看看能不能上网。能上网的话，就再试一次。",
    "再试一次",
  ],
  [SIVI_LOCALE]: [
    "Nerun kan",
    "Rai ne ta ori",
    "Nerun velu, peli riava.",
    "Riren",
  ],
  lzh: [
    "启卷有碍",
    "此卷未能启",
    "请察网路。倘无碍，则重启此页，再试一回。",
    "再启此卷",
  ],
  "zh-CN": [
    "资源加载异常",
    "游戏模块加载失败",
    "请检查网络连接或刷新页面重试，以获取最新游戏文件。",
    "刷新页面重试",
  ],
  "en-US": [
    "Loading error",
    "Could not load the game",
    "Check your connection and reload the page to get the latest game files.",
    "Reload and retry",
  ],
  "ja-JP": [
    "読み込みエラー",
    "ゲームを読み込めませんでした",
    "ネットワーク接続を確認し、ページを再読み込みしてください。",
    "再読み込み",
  ],
  "ko-KR": [
    "불러오기 오류",
    "게임을 불러오지 못했습니다",
    "네트워크 연결을 확인한 뒤 페이지를 새로고침해 주세요.",
    "새로고침",
  ],
  "fr-FR": [
    "Erreur de chargement",
    "Impossible de charger le jeu",
    "Vérifiez votre connexion, puis actualisez la page pour récupérer les fichiers du jeu.",
    "Actualiser la page",
  ],
} satisfies Record<Locale, readonly [string, string, string, string]>;

function showBootError() {
  const override = normalizeLocale(
    new URLSearchParams(location.search).get("lang"),
  );
  let savedLocale: Locale | undefined;
  try {
    savedLocale = parsePreferences(
      localStorage.getItem(PREFERENCES_STORAGE_KEY),
    ).locale;
  } catch {
    // The page may not be allowed to access local storage.
  }
  const locale = override ?? savedLocale ?? detectBrowserLocale();
  document.documentElement.lang = languageTag(locale);
  const ui = document.querySelector("#ui") ?? document.body;
  ui.innerHTML =
    '<div class="overlay"><section class="panel" role="alert"><div class="eyebrow"></div><h2></h2><p></p><div class="actions"><button class="btn primary" type="button"></button></div></section></div>';
  const [kicker, title, detail, reload] = BOOT_ERRORS[locale];
  document.title = title;
  ui.querySelector(".eyebrow")!.textContent = kicker;
  ui.querySelector("h2")!.textContent = title;
  ui.querySelector("p")!.textContent = detail;
  const button = ui.querySelector("button")!;
  button.textContent = reload;
  button.addEventListener("click", () => location.reload());
}

// The preview module and its controls are eliminated from production builds.
export async function loadEntry(loader: () => Promise<unknown>) {
  try {
    await loader();
  } catch (err) {
    console.error("Entry module load failed:", err);
    if (typeof document !== "undefined") showBootError();
  }
}

if (
  import.meta.env.DEV &&
  new URLSearchParams(location.search).has("action-skill")
) {
  void loadEntry(() => import("./preview-action-skill"));
} else if (
  import.meta.env.DEV &&
  new URLSearchParams(location.search).has("action-a")
) {
  void loadEntry(() => import("./preview-action-a"));
} else {
  void loadEntry(async () => {
    const { prepareSaveStorage } = await import("./game/save-lock.ts");
    await prepareSaveStorage();
    return import("./main");
  });
}
