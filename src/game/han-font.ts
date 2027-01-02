import Phaser from "phaser";
import { getLocale, MIRROR_LOCALE, onLocaleChange } from "../i18n/index.ts";

/**
 * Phaser rasterizes Text as soon as it's created. Switch the family only once
 * the font has loaded so labels cached on a previous screen are redrawn too.
 */
export function installMirrorFont(scene: Phaser.Scene) {
  const originals = new WeakMap<Phaser.GameObjects.Text, string>();
  let active = false;
  let stopped = false;

  function refresh(child: Phaser.GameObjects.GameObject) {
    if (!(child instanceof Phaser.GameObjects.Text)) return;
    const original = originals.get(child);
    if (active && original === undefined) {
      originals.set(child, child.style.fontFamily);
      child.setFontFamily(`"Dewlight Mirror", ${child.style.fontFamily}`);
    } else if (!active && original !== undefined) {
      originals.delete(child);
      child.setFontFamily(original);
    }
  }

  function toggle(next: boolean) {
    if (active === next || stopped) return;
    active = next;
    scene.children.list.forEach(refresh);
  }

  function sync() {
    if (getLocale() !== MIRROR_LOCALE) {
      toggle(false);
      return;
    }
    void document.fonts.load('16px "Dewlight Mirror"', "晨").then(
      () => toggle(getLocale() === MIRROR_LOCALE),
      () => toggle(false),
    );
  }

  const added = Phaser.Scenes.Events.ADDED_TO_SCENE;
  scene.events.on(added, refresh);
  const unsubscribe = onLocaleChange(sync);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    stopped = true;
    unsubscribe();
    scene.events.off(added, refresh);
  });
  sync();
}
