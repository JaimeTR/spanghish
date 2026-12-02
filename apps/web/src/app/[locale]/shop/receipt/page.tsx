import Image from "next/image";
import Link from "next/link";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/shop/PrintButton";
import { isLocale } from "@/i18n/routing";
import { retrievePaidSession } from "@/lib/checkout";
import { findProduct, formatAud } from "@/lib/shop";
import { getShopProducts } from "@/lib/shop-source";
import { orderFromSession } from "@/lib/stripe-webhook";
import { localePath } from "@/lib/routes";
import { CONTACT } from "@/lib/site";
import type { PageProps } from "@/lib/page-meta";

export const metadata = { robots: { index: false, follow: false } };

const TEXT = {
  es: { title: "Recibo de compra", order: "Pedido", date: "Fecha", email: "Correo", item: "Material", amount: "Importe", total: "Total pagado", free: "Gratis", print: "Descargar recibo en PDF", back: "Volver", thanks: "Gracias por tu compra.", missing: "No encontramos este pago." },
  en: { title: "Purchase receipt", order: "Order", date: "Date", email: "Email", item: "Material", amount: "Amount", total: "Total paid", free: "Free", print: "Download receipt as PDF", back: "Back", thanks: "Thank you for your purchase.", missing: "We could not find this payment." },
} as const;

/**
 * Recibo propio de Spanglish (logo y estilo de la web), pensado para guardarlo
 * como PDF desde el diálogo de impresión. Solo se muestra con un pago confirmado
 * por Stripe (noindex). No sustituye a la boleta de Stripe.
 */
export default async function ReceiptPage({ params, searchParams }: PageProps & { searchParams: Promise<{ session_id?: string | string[] }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const { session_id } = await searchParams;
  const t = TEXT[locale];

  const paid = await retrievePaidSession(Array.isArray(session_id) ? undefined : session_id);
  if (!paid) {
    return (
      <main id="main" className="mx-auto max-w-xl px-6 py-24 text-center">
        <p className="text-lg text-ink">{t.missing}</p>
        <Link href={localePath(locale, "shop")} className="mt-6 inline-block font-bold text-brand-fuchsia underline">
          {t.back}
        </Link>
      </main>
    );
  }
  const catalog = await getShopProducts();
  const order = orderFromSession(paid, catalog);
  const money = (cents: number) => (cents === 0 ? t.free : `${formatAud(cents)} ${order.currency.toUpperCase()}`);
  const date = new Intl.DateTimeFormat(locale === "es" ? "es-AU" : "en-AU", { dateStyle: "long", timeStyle: "short" }).format(new Date(paid.created * 1000));

  return (
    <main id="main" className="mx-auto my-8 w-full max-w-3xl rounded-lg border border-line bg-white p-8 shadow-sm print:my-0 print:max-w-none print:border-0 print:p-0 print:shadow-none sm:p-12">
      <header className="flex items-center justify-between gap-6 border-b-4 border-brand-fuchsia pb-6">
        <Image src="/logo-spanglish.png" alt="Spanglish" width={102} height={81} priority />
        <div className="text-right">
          <h1 className="font-display text-2xl text-ink">{t.title}</h1>
          <p className="mt-1 font-mono text-sm text-ink-muted">#{order.sessionId.slice(-10).toUpperCase()}</p>
        </div>
      </header>

      <dl className="mt-8 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-ink">
        <dt className="font-bold">{t.date}</dt>
        <dd>{date}</dd>
        {order.email ? (
          <>
            <dt className="font-bold">{t.email}</dt>
            <dd className="[overflow-wrap:anywhere]">{order.email}</dd>
          </>
        ) : null}
      </dl>

      <table className="mt-8 w-full border-collapse text-left text-ink">
        <thead>
          <tr className="border-b border-line text-sm text-ink-muted">
            <th className="py-2 font-semibold">{t.item}</th>
            <th className="py-2 text-right font-semibold">{t.amount}</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={item.id} className="border-b border-line">
              <td className="py-3 font-semibold">{findProduct(item.id, catalog)?.name[locale] ?? item.name}</td>
              <td className="py-3 text-right">{money(item.amountCents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td className="pt-5 text-lg font-bold">{t.total}</td>
            <td className="pt-5 text-right font-display text-2xl text-brand-burgundy">{money(order.totalCents)}</td>
          </tr>
        </tfoot>
      </table>

      <p className="mt-10 border-t border-line pt-5 text-sm text-ink-muted">
        {t.thanks} {CONTACT.email} · {CONTACT.phoneDisplay}
      </p>

      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <PrintButton label={t.print} />
        <Link href={localePath(locale, "shop")} className="inline-flex min-h-12 items-center rounded-lg border-2 border-ink px-6 py-3 font-bold text-ink no-underline">
          {t.back}
        </Link>
      </div>
    </main>
  );
}
