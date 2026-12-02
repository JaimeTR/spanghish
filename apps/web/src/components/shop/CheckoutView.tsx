"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { startCheckout, type CheckoutState } from "@/app/[locale]/shop/actions";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/routes";
import { findProduct, formatAud, subtotalCents } from "@/lib/shop";
import { CONTACT } from "@/lib/site";
import {
  ArrowLeftIcon,
  DownloadIcon,
  LockIcon,
  MailIcon,
  PhoneIcon,
  ReceiptIcon,
  TrashIcon,
} from "../icons";
import { btnInk, btnPrimary } from "../styles";
import { useCart } from "./CartProvider";
import { CustomerFields } from "./CustomerFields";
import { EmbeddedPayment } from "./EmbeddedPayment";
import { TestModeNotice } from "./TestModeNotice";

/** Página de checkout: resumen del carrito a la izquierda y el pago de Stripe (dentro de la web) a la derecha. */
export function CheckoutView({ locale }: { locale: Locale }) {
  const t = useTranslations("checkout");
  const tc = useTranslations("cart");
  const { ids, ready, remove, products: catalog } = useCart();
  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(
    startCheckout,
    { status: "idle" },
  );
  const products = ids
    .map((id) => findProduct(id, catalog))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
  const paying = state.status === "embedded";
  // El pago de Stripe se abre en un modal; cerrarlo no pierde el pedido (se reabre con el botón).
  const [dismissed, setDismissed] = useState<string | null>(null);
  const modalOpen = state.status === "embedded" && dismissed !== state.clientSecret;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  // El modal va en <body>: así no hereda la opacidad/transformaciones de las secciones animadas.
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalOpen && !dialog.open) dialog.showModal();
    if (!modalOpen && dialog.open) dialog.close();
  }, [modalOpen]);

  if (!ready) return <p className="py-10 text-lg text-ink">{t("loading")}</p>;
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 py-6">
        <p className="text-lg text-ink">{tc("empty")}</p>
        <Link href={localePath(locale, "shop")} className={btnPrimary}>
          {tc("emptyCta")}
        </Link>
      </div>
    );
  }

  const steps = [
    { key: "cart", state: "done" },
    { key: "pay", state: "current" },
    { key: "done", state: "todo" },
  ] as const;

  return (
    <>
      <ol
        aria-label={t("steps.label")}
        className="checkout-steps mb-8 flex items-center gap-2 text-sm font-bold sm:gap-3"
      >
        {steps.map((st, i) => (
          <li
            key={st.key}
            aria-current={st.state === "current" ? "step" : undefined}
            data-state={st.state}
            className="checkout-step flex items-center gap-2 sm:gap-3"
          >
            <span className="checkout-step__dot inline-flex size-7 items-center justify-center text-xs">
              {st.state === "done" ? "✓" : i + 1}
            </span>
            <span>{t(`steps.${st.key}`)}</span>
            {i < steps.length - 1 ? (
              <span
                aria-hidden="true"
                className="checkout-step__line h-px w-6 sm:w-12"
              />
            ) : null}
          </li>
        ))}
      </ol>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-start">
        <section
          aria-labelledby="checkout-summary"
          className="checkout-panel rounded-[1.75rem] border-2 border-ink/10 bg-surface p-5 sm:p-6 lg:sticky lg:top-28"
        >
          <h2
            id="checkout-summary"
            className="font-display text-[1.75rem] leading-none text-brand-burgundy"
          >
            {t("summary")}
          </h2>
          <ul
            aria-label={tc("itemsLabel")}
            className="mt-4 flex flex-col gap-3"
          >
            {products.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className="relative block size-14 shrink-0 overflow-hidden rounded-xl bg-cream ring-1 ring-ink/10">
                  {p.image ? (
                    <Image
                      src={p.image.src}
                      alt=""
                      fill
                      sizes="3.5rem"
                      unoptimized={p.image.src.startsWith("http")}
                      className="object-contain"
                    />
                  ) : null}
                </span>
                <span
                  className="min-w-0 flex-1 leading-snug font-extrabold"
                  lang={locale === "es" ? p.nameLang : undefined}
                >
                  {p.name[locale]}
                </span>
                <span className="font-semibold">{formatAud(p.priceCents)}</span>
                {!paying ? (
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    aria-label={tc("removeLabel", { name: p.name[locale] })}
                    title={tc("remove")}
                    className="remove-btn inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-muted transition-colors duration-200 hover:bg-brand-fuchsia/10 hover:text-brand-fuchsia"
                  >
                    <TrashIcon />
                    <span className="sr-only">{tc("remove")}</span>
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
          <dl className="mt-5 flex flex-col gap-3 border-t border-line pt-4">
            <div className="flex items-baseline justify-between gap-4 text-base text-ink-muted">
              <dt>
                {t("subtotal")} · {products.length} {t("items").toLowerCase()}
              </dt>
              <dd className="font-semibold text-ink">{formatAud(subtotalCents(ids, catalog))}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 rounded-md bg-surface-sunken px-4 py-3 text-lg">
              <dt className="font-bold">{t("total")}</dt>
              <dd className="font-display text-[1.75rem] leading-none text-brand-burgundy">
                {formatAud(subtotalCents(ids, catalog))}{" "}
                <span className="font-sans text-base font-bold text-ink">AUD</span>
              </dd>
            </div>
          </dl>
          <p className="mt-1 text-sm text-ink-muted">{tc("currencyNote")}</p>
          <div className="checkout-help mt-6 rounded-[1.25rem] bg-surface-sunken p-4 text-sm">
            <p className="font-bold text-ink">{t("helpTitle")}</p>
            <p className="mt-1 text-ink-muted">{t("helpBody")}</p>
            <p className="mt-3 flex flex-col gap-1">
              <a
                href={`mailto:${CONTACT.email}`}
                className="inline-flex min-h-9 items-center gap-2 font-semibold text-brand-burgundy no-underline hover:underline [overflow-wrap:anywhere]"
              >
                <MailIcon className="size-4 shrink-0" />
                {CONTACT.email}
              </a>
              <a
                href={`tel:${CONTACT.phoneE164}`}
                className="inline-flex min-h-9 items-center gap-2 font-semibold text-brand-burgundy no-underline hover:underline"
              >
                <PhoneIcon className="size-4 shrink-0" />
                {CONTACT.phoneDisplay}
              </a>
            </p>
          </div>
        </section>

        <section
          aria-labelledby="checkout-pay"
          className="checkout-panel checkout-panel--pay rounded-[1.75rem] border-2 border-ink/10 bg-cream p-3 sm:p-5"
        >
          <h2
            id="checkout-pay"
            className="px-2 font-display text-[1.75rem] leading-none text-brand-burgundy"
          >
            {t("pay")}
          </h2>
          <div className="mt-3 px-2">
            <TestModeNotice />
          </div>
          {paying ? (
            <div className="mt-3 px-2 pb-2">
              <p className="mb-4 text-ink">{t("payLead")}</p>
              <button type="button" onClick={() => setDismissed(null)} className={`${btnPrimary} w-full`}>
                {t("resumePay")}
              </button>
            </div>
          ) : (
            <form action={formAction} className="mt-3 px-2 pb-2">
              <input type="hidden" name="locale" value={locale} />
              {ids.map((id) => (
                <input key={id} type="hidden" name="id" value={id} />
              ))}
              <p className="mb-4 text-ink">{t("payLead")}</p>
              <CustomerFields invalid={state.status === "details"} />
              <button
                type="submit"
                disabled={pending}
                className={`${btnPrimary} w-full disabled:cursor-progress disabled:opacity-80`}
              >
                {pending ? tc("pending") : t("continue")}
              </button>
              {state.status !== "idle" && !pending ? (
                <div
                  role="alert"
                  className="mt-4 rounded-[1.25rem] border-2 border-brand-burgundy bg-surface px-4 py-3"
                >
                  <p className="font-bold text-ink">{tc(state.status)}</p>
                  <p className="mt-1 text-ink">
                    {tc("contactLead")}{" "}
                    <a
                      href={`mailto:${CONTACT.email}`}
                      className="font-bold text-brand-burgundy underline decoration-2 underline-offset-4 [overflow-wrap:anywhere]"
                    >
                      {CONTACT.email}
                    </a>
                  </p>
                </div>
              ) : null}
            </form>
          )}
          <ul className="checkout-trust mt-4 grid gap-3 px-2 sm:grid-cols-3">
            {(
              [
                ["secure", LockIcon],
                ["instant", DownloadIcon],
                ["receipt", ReceiptIcon],
              ] as const
            ).map(([k, Icon]) => (
              <li
                key={k}
                className="checkout-trust__item flex gap-2.5 rounded-[1rem] bg-surface p-3 text-xs leading-snug"
              >
                <Icon className="mt-0.5 size-5 shrink-0 text-brand-purple" />
                <span>
                  <strong className="block text-sm text-ink">
                    {t(`${k}Title`)}
                  </strong>
                  <span className="text-ink-muted">{t(`${k}Body`)}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-4 px-2 text-xs leading-relaxed text-ink-muted">
            {t.rich("terms", {
              terms: (c) => (
                <Link
                  href={localePath(locale, "terms")}
                  className="font-semibold text-ink underline underline-offset-2"
                >
                  {c}
                </Link>
              ),
              privacy: (c) => (
                <Link
                  href={localePath(locale, "privacy")}
                  className="font-semibold text-ink underline underline-offset-2"
                >
                  {c}
                </Link>
              ),
            })}
          </p>
          <p className="mt-4 px-2">
            <Link
              href={localePath(locale, "shop")}
              title={t("keepShopping")}
              className={`${btnInk} !min-h-11 !px-4 !text-base`}
            >
              <ArrowLeftIcon />
              <span className="sr-only">{t("keepShopping")}</span>
            </Link>
          </p>
        </section>
      </div>
      {mounted ? createPortal(
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => state.status === "embedded" && setDismissed(state.clientSecret)}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="checkout-dialog m-auto w-[min(34rem,calc(100%-2rem))] max-h-[calc(100dvh-2rem)] overflow-visible bg-transparent p-0 text-ink backdrop:bg-ink/55"
      >
        {state.status === "embedded" && modalOpen ? (
          <div className="flex max-h-[calc(100dvh-2rem)] flex-col rounded-lg border border-line bg-white shadow-xl">
            <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3 sm:px-6">
              <h2 id={titleId} className="font-display text-xl leading-none text-ink">
                {t("pay")} · {formatAud(subtotalCents(ids, catalog))} AUD
              </h2>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label={t("closePay")}
                className="inline-flex size-10 items-center justify-center rounded-md text-ink transition-colors hover:bg-ink/8"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
                  <path d="M5 5l10 10M15 5L5 15" />
                </svg>
              </button>
            </div>
            <div className="overflow-y-auto px-2 py-3 sm:px-3">
              <TestModeNotice />
              <EmbeddedPayment clientSecret={state.clientSecret} locale={locale} onDone={() => {}} />
            </div>
          </div>
        ) : null}
      </dialog>,
      document.body) : null}
    </>
  );
}
