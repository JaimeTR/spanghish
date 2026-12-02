"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const KEY = "spanglish-theme";
const THEMES = ["classic", "polished", "adult"] as const;
type Theme = (typeof THEMES)[number];

/** Elige el estilo visual de la web. Se recuerda en el navegador. */
export function ThemeToggle() {
  const t = useTranslations("nav");
  const [theme, setTheme] = useState<Theme>("classic");

  useEffect(() => {
    const cur = document.documentElement.dataset.theme;
    setTheme(cur === "polished" || cur === "adult" ? cur : "classic");
  }, []);

  function change(next: Theme) {
    setTheme(next);
    if (next === "classic") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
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
