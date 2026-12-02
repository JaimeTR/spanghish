"use client";

import { useTranslations } from "next-intl";

/**
 * Aviso visible solo con claves de prueba de Stripe (pk_test_…): el pago se hace
 * dentro de la web, pero no se cobra nada. Desaparece solo al poner la clave real.
 */
export function TestModeNotice() {
  const t = useTranslations("checkout.testMode");
  if (
    !process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim().startsWith(
      "pk_test_",
    )
  )
    return null;
  return (
    <div
      role="note"
      className="test-mode mb-4 rounded-[1rem] border border-brand-purple/30 bg-brand-purple/8 px-4 py-3 text-sm leading-snug"
    >
      <p className="font-bold text-brand-purple">{t("title")}</p>
      <p className="mt-1 text-ink-muted">{t("body")}</p>
    </div>
  );
}
