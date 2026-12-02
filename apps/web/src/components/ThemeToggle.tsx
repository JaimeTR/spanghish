"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const KEY = "spanglish-theme";

/** Alterna entre el estilo original y el sobrio ("adult"). Se recuerda en el navegador. */
export function ThemeToggle() {
  const t = useTranslations("nav");
  const [adult, setAdult] = useState(false);

  useEffect(() => {
    setAdult(document.documentElement.dataset.theme === "adult");
  }, []);

  function toggle() {
    const next = !adult;
    setAdult(next);
    if (next) document.documentElement.dataset.theme = "adult";
    else delete document.documentElement.dataset.theme;
    try {
      localStorage.setItem(KEY, next ? "adult" : "classic");
    } catch {
      /* sin almacenamiento: el estilo dura solo esta visita */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={adult}
      className="inline-flex min-h-11 items-center whitespace-nowrap rounded-full border-2 border-ink/15 bg-surface px-3 text-sm font-bold text-text-muted transition-colors duration-150 hover:bg-surface-sunken hover:text-text"
    >
      {t("themeToggle")}
    </button>
  );
}
