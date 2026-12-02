import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/routing";
import { crumbsJsonLd, type PageProps } from "@/lib/page-meta";
import { localePath } from "@/lib/routes";
import { CONTACT } from "@/lib/site";
import { PageHero } from "./PageHero";
import { PageShell } from "./PageShell";
import { container } from "./styles";

/**
 * Texto legal (privacidad, términos): hero sobrio, índice a la izquierda y
 * cada sección en su tarjeta numerada. Los textos van en `page.<namespace>.sections.*.body.*`
 * y pueden usar {email} y {phone}.
 */
export async function LegalPage({ params, route, namespace }: PageProps & { route: "privacy" | "terms"; namespace: string }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: `page.${namespace}` });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const values = { email: CONTACT.email, phone: CONTACT.phoneDisplay };
  const sections = Object.keys(t.raw("sections") as Record<string, unknown>);

  return (
    <PageShell locale={locale} route={route} jsonLd={[await crumbsJsonLd(locale, [{ route, name: t("title") }])]}>
      <PageHero
        image="none"
        tone="purple"
        crumbs={[
          { label: tn("homeCrumb"), href: localePath(locale, "home") },
          { label: t("title"), href: localePath(locale, route) },
        ]}
        titleA={t("title")}
        lead={
          <>
            <p>{t("lead")}</p>
            <p className="mt-4 text-base font-semibold">{t("updated")}</p>
          </>
        }
      />
      <div className="bg-surface-sunken py-16 lg:py-24">
        <div className={`${container} grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-12`}>
          <nav aria-label={t("title")} className="rounded-lg border border-line bg-white p-5 shadow-sm lg:sticky lg:top-28 lg:col-span-4">
            <ol className="flex flex-col gap-1">
              {sections.map((s, i) => (
                <li key={s}>
                  <a
                    href={`#sec-${s}`}
                    className="group flex min-h-11 items-center gap-3 rounded-md px-2 font-semibold text-ink no-underline transition-colors hover:bg-brand-purple/10 hover:text-brand-purple"
                  >
                    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand-purple/10 text-sm text-brand-purple transition-colors group-hover:bg-brand-fuchsia group-hover:text-white">
                      {i + 1}
                    </span>
                    {t(`sections.${s}.title`)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="flex flex-col gap-5 lg:col-span-8">
            {sections.map((s, i) => (
              <section key={s} id={`sec-${s}`} aria-labelledby={`sec-${s}-h`} className="scroll-mt-28 rounded-lg border border-line bg-white p-6 shadow-sm sm:p-8">
                <h2 id={`sec-${s}-h`} className="flex items-center gap-4 font-display text-[clamp(1.3rem,2.6vw,1.7rem)] leading-tight text-brand-purple">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-fuchsia text-base text-white!">
                    {i + 1}
                  </span>
                  {t(`sections.${s}.title`)}
                </h2>
                {Object.keys(t.raw(`sections.${s}.body`) as Record<string, string>).map((p) => (
                  <p key={p} className="mt-4 text-lg leading-relaxed text-ink-muted">
                    {t(`sections.${s}.body.${p}`, values)}
                  </p>
                ))}
              </section>
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
