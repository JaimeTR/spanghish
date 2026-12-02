"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Marco de la cabecera: arriba del todo es transparente y al hacer scroll queda fija
 * como una píldora flotante, clara y del mismo ancho que el contenido (estilos en
 * globals.css, por `data-scrolled`).
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header data-floating data-scrolled={scrolled} className="site-header sticky top-0 z-30">
      <div className="mx-auto w-full max-w-[76rem] px-4 pt-3 sm:px-6 lg:px-10">{children}</div>
    </header>
  );
}
