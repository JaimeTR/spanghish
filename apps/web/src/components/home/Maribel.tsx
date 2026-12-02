import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { localePath } from "@/lib/routes";
import { Bubble, SectionQuestion } from "../Bubble";
import { ArrowIcon } from "../icons";
import { MaribelPhoto } from "../MaribelPhoto";
import { btnOnDarkOutline, container } from "../styles";

const FACTS = ["native", "certified", "based"] as const;

/**
 * Campo burdeos. Foto de Maribel en bocadillo con el tratamiento de marca y,
 * encima, su saludo rotulado como el logo.
 */
export function Maribel() {
  const t = useTranslations("maribel");
  const tc = useTranslations("common");
  const locale = useLocale() as Locale;

  return (
    <section id="maribel" aria-labelledby="maribel-title" className="on-dark bg-brand-burgundy py-20 text-on-primary lg:py-28">
      <div className={`${container} grid items-center gap-14 lg:grid-cols-12`}>
        <div className="lg:col-span-6">
          <SectionQuestion id="maribel-title" tone="yellow">
            {t("question")}
          </SectionQuestion>
          <p className="mt-10 max-w-[34rem] text-xl leading-relaxed sm:text-[1.375rem]">{t("body")}</p>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-on-primary/90">{t("body2")}</p>
          <p className="mt-5 max-w-[34rem] text-lg leading-relaxed text-on-primary/90">{t("body3")}</p>
          <Link href={localePath(locale, "teachers")} className={`${btnOnDarkOutline} mt-8 border-white! bg-[#fff]! text-brand-burgundy! hover:bg-brand-yellow!`}>
            {tc("relatedTeachers")}
            <ArrowIcon />
          </Link>
        </div>

        {/* Ella habla: el bocadillo va encima y su cola apunta a su foto. */}
        <div className="mx-auto w-full max-w-[26rem] lg:col-span-6 lg:mx-auto">
          <Bubble
            tone="purple"
            tail="right"
            shadow
            className="relative z-10 -rotate-2 "
            boxClassName="px-6 py-5 sm:px-7 sm:py-6"
          >
            <p aria-hidden="true" className="font-display text-[clamp(1rem,2.6vw,1.25rem)] leading-none text-[#ffd1de]">
              {t("hello")}
            </p>
            <p className="lettering mt-1 font-display text-[clamp(1.5rem,4.6vw,2.1rem)] leading-[0.95] text-white">
              {t("name")}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {FACTS.map((key) => (
                <li key={key} className="rounded-full border border-white/35 bg-white/15 px-3.5 py-1.5 text-sm font-bold text-white">
                  {t(`facts.${key}`)}
                </li>
              ))}
            </ul>
          </Bubble>
          <MaribelPhoto alt={t("photoAlt")} className="mx-auto mt-8 w-[min(86%,20rem)] sm:w-[21rem]" />
        </div>
      </div>
    </section>
  );
}
