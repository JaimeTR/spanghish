import Link from "next/link";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { FreeLessonBand } from "@/components/FreeLessonBand";
import { ArrowIcon } from "@/components/icons";
import { HeroChat, heroButtons, PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { container } from "@/components/styles";
import { TeacherPhoto } from "@/components/TeacherPhoto";
import { isLocale } from "@/i18n/routing";
import { crumbsJsonLd, innerPageMetadata, type PageProps } from "@/lib/page-meta";
import { bookingPath, localePath } from "@/lib/routes";
import { teacherPath } from "@/lib/teachers";
import { loadTeachers } from "@/lib/teachers-source";

// Literal: Next lo lee en tiempo de compilación (igual a PLATFORM_REVALIDATE_SECONDS).
export const revalidate = 300;

export function generateMetadata({ params }: PageProps) {
  return innerPageMetadata(params, "teachers", "teachers");
}

export default async function TeachersPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "page.teachers" });
  const tc = await getTranslations({ locale, namespace: "common" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const buttons = heroButtons("burgundy");
  const { teachers } = await loadTeachers(locale);

  const firstNames = teachers.map((teacher) => teacher.name.split(" ")[0] ?? teacher.name);
  const answer =
    firstNames.length === 1
      ? t("answerOne", { name: firstNames[0]! })
      : t("answer", { names: new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(firstNames) });

  return (
    <PageShell locale={locale} route="teachers" jsonLd={[await crumbsJsonLd(locale, [{ route: "teachers", name: t("title") }])]}>
      <PageHero
        tone="burgundy"
        crumbs={[
          { label: tn("homeCrumb"), href: localePath(locale, "home") },
          { label: t("title"), href: localePath(locale, "teachers") },
        ]}
        titleA={t("title")}
        lead={<p>{t("lead")}</p>}
        actions={
          <Link href={bookingPath(locale)} className={buttons.primary}>
            {tc("freeLesson.cta")}
            <ArrowIcon />
          </Link>
        }
        aside={<HeroChat ask={t("ask")} answer={answer} answerTone="yellow" />}
      />

      <section aria-labelledby="team-title" className="bg-cream py-20 lg:py-28">
        <div className={container}>
          <h2 id="team-title" className="sr-only">
            {t("title")}
          </h2>
          <ul className="grid gap-6 lg:grid-cols-2 lg:gap-8">
            {teachers.map((teacher) => (
              <li
                key={teacher.slug}
                className="group/card relative flex flex-col gap-6 rounded-lg border border-line bg-white p-6 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:gap-8 sm:p-8"
              >
                <TeacherPhoto
                  teacher={teacher}
                  sizes="(min-width: 640px) 14rem, 70vw"
                  className="w-full max-w-[14rem] shrink-0 sm:w-[12rem]"
                />
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-wide text-brand-purple">{teacher.role}</p>
                  <h3 className="mt-1 font-display text-[clamp(1.6rem,3vw,2rem)] leading-tight text-ink">
                    {/* Enlace extendido: toda la tarjeta es clicable y el nombre accesible es solo el nombre. */}
                    <Link
                      href={teacherPath(locale, teacher.slug)}
                      className="no-underline after:absolute after:inset-0 after:content-['']"
                    >
                      {teacher.name}
                    </Link>
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-ink-muted">{teacher.tagline}</p>
                  <span
                    aria-hidden="true"
                    className="mt-5 inline-flex items-center gap-2 rounded-md bg-brand-fuchsia px-4 py-2 text-sm font-bold text-white transition-colors group-hover/card:bg-brand-burgundy"
                  >
                    {t("viewProfile")}
                    <ArrowIcon className="size-4" />
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FreeLessonBand />
    </PageShell>
  );
}
