import { DownloadIcon, MailIcon, ReceiptIcon } from "@/components/icons";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { heroButtons, PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { container } from "@/components/styles";
import { isLocale } from "@/i18n/routing";
import { innerPageMetadata, type PageProps } from "@/lib/page-meta";
import { parsePurchases } from "@/lib/purchases";
import { localePath } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { LoginLinkForm } from "./LoginLinkForm";
import { signOutCustomer } from "./actions";

export function generateMetadata({ params }: PageProps) {
  return innerPageMetadata(params, "myPurchases", "myPurchases");
}

export const dynamic = "force-dynamic";

/** "Mis compras": acceso con enlace al correo (sin contraseña) y descargas de lo comprado. */
export default async function MyPurchasesPage({ params, searchParams }: PageProps & { searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const { error } = await searchParams;
  const t = await getTranslations({ locale, namespace: "page.myPurchases" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const buttons = heroButtons("purple");
  // Botón sólido para las tarjetas blancas (el del hero es blanco).
  const solid = "btn inline-flex min-h-12 items-center rounded-md bg-brand-fuchsia px-6 font-bold text-white no-underline";

  const supabase = await createClient();
  const user = supabase ? (await supabase.auth.getUser()).data.user : null;
  const purchases = supabase && user ? parsePurchases((await supabase.rpc("my_shop_purchases")).data) : [];
  const money = new Intl.NumberFormat(locale === "es" ? "es-AU" : "en-AU", { style: "currency", currency: "AUD" });
  const date = new Intl.DateTimeFormat(locale === "es" ? "es-AU" : "en-AU", { dateStyle: "long" });

  return (
    <PageShell locale={locale} route="myPurchases">
      <PageHero
        tone="purple"
        crumbs={[
          { label: tn("homeCrumb"), href: localePath(locale, "home") },
          { label: tn("shop"), href: localePath(locale, "shop") },
          { label: t("crumb"), href: localePath(locale, "myPurchases") },
        ]}
        titleA={t("title")}
        lead={<p>{user ? t("leadIn") : t("leadOut")}</p>}
        actions={
          <Link href={localePath(locale, "shop")} className={buttons.primary}>
            {t("backShop")}
          </Link>
        }
      />
      <section aria-label={t("title")} className="bg-surface-sunken py-14 lg:py-20">
        <div className={container}>
          {user ? (
            <div className="mx-auto max-w-3xl">
              {purchases.length === 0 ? (
                <p className="rounded-lg border border-line bg-white p-6 text-lg text-ink shadow-sm">{t("empty")}</p>
              ) : null}
              <ul className="flex flex-col gap-5">
                {purchases.map((o) => (
                  <li key={o.id} className="overflow-hidden rounded-lg border border-line bg-white shadow-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-line bg-brand-purple/5 px-5 py-3.5">
                      <span className="flex items-center gap-3 font-semibold text-ink">
                        <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-md bg-brand-purple text-white">
                          <ReceiptIcon className="size-5" />
                        </span>
                        {date.format(new Date(o.createdAt))}
                      </span>
                      <span className="font-display text-xl text-brand-purple">{money.format(o.totalCents / 100)}</span>
                    </div>
                    <ul className="divide-y divide-line">
                      {o.items.map((i) => (
                        <li key={i.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                          <span className="text-lg font-semibold text-ink">{i.name}</span>
                          {i.hasFile ? (
                            <a href={`/api/my-downloads/${i.id}`} className={`${solid} gap-2`}>
                              <DownloadIcon />
                              {t("download")}
                            </a>
                          ) : (
                            <span className="text-sm text-ink-muted">{t("noFile")}</span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              <form action={signOutCustomer} className="mt-8">
                <input type="hidden" name="locale" value={locale} />
                <button type="submit" className="inline-flex min-h-11 items-center font-bold text-brand-purple underline decoration-2 underline-offset-4">
                  {t("signOut")}
                </button>
              </form>
            </div>
          ) : (
            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-5">
                <h2 className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-ink">{t("stepsTitle")}</h2>
                <ol className="mt-6 flex flex-col gap-5">
                  {(["one", "two", "three"] as const).map((k, n) => (
                    <li key={k} className="flex gap-4">
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-fuchsia font-display text-lg text-white">
                        {n + 1}
                      </span>
                      <div>
                        <p className="font-display text-xl leading-tight text-ink">{t(`steps.${k}.title`)}</p>
                        <p className="mt-1 text-ink-muted">{t(`steps.${k}.body`)}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="rounded-lg border border-line bg-white p-6 shadow-[0_18px_40px_-24px_rgb(89_47_133/0.45)] sm:p-9 lg:col-span-7">
                {error === "link" ? <p role="alert" className="mb-4 rounded-md border border-brand-burgundy/30 bg-brand-burgundy/5 px-4 py-3 font-semibold text-brand-burgundy">{t("linkError")}</p> : null}
                <span aria-hidden="true" className="flex size-14 items-center justify-center rounded-lg bg-brand-purple text-white">
                  <MailIcon className="size-7" />
                </span>
                <h2 className="mt-5 font-display text-[clamp(1.5rem,3vw,2rem)] leading-tight text-ink">{t("formTitle")}</h2>
                <p className="mt-2 mb-6 max-w-[52ch] text-lg text-ink-muted">{t("howItWorks")}</p>
                <LoginLinkForm
                  locale={locale}
                  buttonClass={solid}
                  labels={{ email: t("email"), submit: t("send"), sent: t("sent"), invalid: t("invalid"), failed: t("failed") }}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </PageShell>
  );
}
