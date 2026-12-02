"use client";

import { useEffect } from "react";

/**
 * Los bloques de cada sección aparecen suavemente al entrar en pantalla y se
 * atenúan al salir (hacia arriba) o se preparan de nuevo (hacia abajo), así
 * hay entrada y salida en los dos sentidos del scroll. Sin JS o con "reducir
 * movimiento" todo se ve siempre. La primera sección (el hero) no se anima.
 */
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("main > section:not(:first-child) > *, main > div:not(:first-child) > *"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const el = e.target as HTMLElement;
          if (e.isIntersecting) {
            el.classList.remove("reveal-pending", "reveal-out");
          } else if (e.boundingClientRect.top > window.innerHeight * 0.5) {
            el.classList.add("reveal-pending");
            el.classList.remove("reveal-out");
          } else {
            el.classList.add("reveal-out");
            el.classList.remove("reveal-pending");
          }
        }
      },
      { rootMargin: "-6% 0px -8% 0px", threshold: 0.06 },
    );
    for (const el of targets) {
      el.setAttribute("data-reveal", "");
      if (el.getBoundingClientRect().top > window.innerHeight * 0.92) el.classList.add("reveal-pending");
      io.observe(el);
    }
    return () => {
      io.disconnect();
      for (const el of targets) {
        el.classList.remove("reveal-pending", "reveal-out");
        el.removeAttribute("data-reveal");
      }
    };
  }, []);
  return null;
}
