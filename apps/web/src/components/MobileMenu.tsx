"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * Menú de móvil: botón solo con icono (hamburguesa) que abre un panel a pantalla
 * completa. El panel va en <body> (la cabecera tiene desenfoque y encerraría su
 * posición fija). Al abrir, el foco va al primer enlace y el fondo no se desplaza;
 * Escape o elegir un enlace lo cierran y, con Escape, el foco vuelve al botón.
 * Oculto desde `lg`, donde la navegación está a la vista.
 */
export function MobileMenu({ label, closeLabel, logo, children }: { label: string; closeLabel: string; logo: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("a[href], button")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    // Si se agranda la ventana a escritorio, se cierra solo.
    const onResize = () => window.innerWidth >= 1024 && setOpen(false);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={label}
        onClick={() => setOpen(true)}
        className="inline-flex size-11 items-center justify-center rounded-lg bg-brand-purple text-[#fff]! transition-colors hover:bg-brand-burgundy lg:hidden"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
          <path d="M3 6h14M3 10h14M3 14h9" />
        </svg>
      </button>
      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a[href]")) setOpen(false);
            }}
            className="mobile-menu on-dark fixed inset-0 z-50 flex flex-col overflow-y-auto bg-structure text-on-structure lg:hidden"
          >
            <div className="mx-auto flex w-full max-w-[76rem] shrink-0 items-center justify-between px-4 pt-5 sm:px-6">
              {logo}
              <button
                type="button"
                aria-label={closeLabel}
                onClick={() => {
                  setOpen(false);
                  buttonRef.current?.focus();
                }}
                className="inline-flex size-11 items-center justify-center rounded-lg border border-white/35 bg-white/10 text-[#fff]! transition-colors hover:bg-white/20"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>
            <div className="mx-auto flex w-full max-w-[76rem] flex-1 flex-col px-4 pt-6 pb-10 sm:px-6">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
