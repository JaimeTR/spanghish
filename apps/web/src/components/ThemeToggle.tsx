"use client";

import { useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";

const KEY = "spanglish-theme";
const THEMES = ["adult", "polished", "classic"] as const;
type Theme = (typeof THEMES)[number];

// El tema vive en <html data-theme>; lo leemos como fuente externa (sin setState en efectos).
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const getSnapshot = (): Theme => {
  const cur = document.documentElement.dataset.theme;
  return cur === "classic" || cur === "polished" ? cur : "adult";
};
const getServerSnapshot = (): Theme => "adult";

/** Elige el estilo visual de la web. Se recuerda en el navegador. */
export function ThemeToggle() {
  const t = useTranslations("nav");
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  function change(next: Theme) {
    document.documentElement.dataset.theme = next;
    listeners.forEach((cb) => cb());
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* sin almacenamiento: el estilo dura solo esta visita */
    }
  }

  return (
    <select
      aria-label={t("themeLabel")}
      value={theme}
      onChange={(e) => change(e.target.value as Theme)}
      className="min-h-11 rounded-full border-2 border-ink/15 bg-surface px-2 text-sm font-bold text-text-muted hover:bg-surface-sunken hover:text-text"
    >
      {THEMES.map((v) => (
        <option key={v} value={v}>
          {t(`theme_${v}`)}
        </option>
      ))}
    </select>
  );
}
