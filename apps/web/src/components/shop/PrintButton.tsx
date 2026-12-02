"use client";

/** Abre el diálogo de impresión: ahí se elige "Guardar como PDF". Se oculta al imprimir. */
export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn print:hidden inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 font-bold text-on-primary"
    >
      {label}
    </button>
  );
}
