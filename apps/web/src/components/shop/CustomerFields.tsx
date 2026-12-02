"use client";

import { useTranslations } from "next-intl";

/**
 * Datos básicos antes de pagar: con ellos se crea la cuenta de la persona (el correo es su
 * usuario) y se prellena el pago de Stripe. Los valida el servidor (shop/actions.ts).
 */
export function CustomerFields({ invalid = false }: { invalid?: boolean }) {
  const t = useTranslations("checkout.customer");
  const field =
    "mt-1 block w-full rounded-md border border-line bg-white px-3 py-2.5 text-base text-ink outline-none focus:border-brand-purple focus:ring-2 focus:ring-brand-purple/30";
  return (
    <fieldset className="mb-4 flex flex-col gap-3">
      <legend className="mb-1 font-display text-lg text-ink">{t("title")}</legend>
      <label className="block text-sm font-semibold text-ink">
        {t("name")}
        <input name="name" type="text" required minLength={2} maxLength={100} autoComplete="name" aria-invalid={invalid} className={field} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        {t("email")}
        <input name="email" type="email" required maxLength={254} autoComplete="email" inputMode="email" aria-invalid={invalid} className={field} />
      </label>
      <p className="text-sm text-ink-muted">{t("help")}</p>
    </fieldset>
  );
}
