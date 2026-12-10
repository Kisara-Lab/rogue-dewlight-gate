// The preview module and its controls are eliminated from production builds.
export async function loadEntry(loader: () => Promise<unknown>) {
  try {
    await loader();
  } catch (err) {
    console.error("Entry module load failed:", err);
    if (typeof document !== "undefined") {
      const ui = document.querySelector("#ui") ?? document.body;
      if (ui) {
        ui.innerHTML =
          '<div class="overlay"><section class="panel"><div class="eyebrow">BOOT ERROR · 资源加载异常</div><h2>游戏模块加载失败</h2><p>请检查网络连接或刷新页面重试，以获取最新游戏文件。</p><div class="actions"><button class="btn primary" type="button" onclick="location.reload()">刷新页面重试</button></div></section></div>';
      }
    }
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
  void loadEntry(() => import("./main"));
}
