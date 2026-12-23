import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { bookingPath, HEADER_NAV, localePath, type HeaderNavKey, type RouteKey } from "@/lib/routes";
import { appLoginUrl } from "@/lib/site";
import { UserIcon } from "./icons";
import { HeaderShell } from "./HeaderShell";
import { LocaleSwitch } from "./LocaleSwitch";
import { MobileMenu } from "./MobileMenu";
import { MobileNavGroup, NavDisclosure, type NavSubItem, type NavTone } from "./NavDisclosure";
import { CartButton } from "./shop/CartButton";
import { btnOnDark, btnOnDarkOutline, btnPrimary } from "./styles";

/** Color y edad de cada subpágina de "Clases" (el mismo que en la home) y de "Recursos". */
const SUB_STYLE: Partial<Record<RouteKey, { tone: NavTone; age?: "adults" | "kids" | "mature" }>> = {
  adults: { tone: "fuchsia", age: "adults" },
  kids: { tone: "yellow", age: "kids" },
  mature: { tone: "purple", age: "mature" },
  online: { tone: "burgundy" },
  learn: { tone: "yellow" },
  faq: { tone: "yellow" },
  shop: { tone: "fuchsia" },
};

/** Botón que despliega cada grupo y posición de la cola del panel (apunta al chevrón). */
const GROUP: Partial<Record<HeaderNavKey, { toggle: "showLessons" | "showResources" | "showContact"; tail: string }>> = {
  lessons: { toggle: "showLessons", tail: "left-[5.25rem] xl:left-[5.75rem]" },
  resources: { toggle: "showResources", tail: "left-[6.4rem] xl:left-[6.9rem]" },
  contact: { toggle: "showContact", tail: "left-[6.4rem] xl:left-[6.9rem]" },
};

export function SiteHeader({
  locale,
  current,
  route,
}: {
  locale: Locale;
  current?: HeaderNavKey;
  /** Página actual, para marcar la subpágina activa del desplegable. */
  route?: RouteKey;
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("common.audiences");
  const items = HEADER_NAV.map((item) => {
    const isCurrent = item.key === current;
    const children: NavSubItem[] | undefined =
      "children" in item
        ? item.children.map((c) => {
            const style = SUB_STYLE[c.route];
            return {
              key: c.key,
              href: localePath(locale, c.route),
              label: t(c.key),
              badge: style?.age ? tc(`${style.age}.age`) : undefined,
              tone: style?.tone ?? "neutral",
              current: c.route === route,
            };
          })
        : undefined;
    return {
      key: item.key,
      href: localePath(locale, item.route),
      current: isCurrent,
      /** En la página del enlace, "page"; en una de sus subpáginas, "true". */
      ariaCurrent: isCurrent ? (item.route === route || !children ? ("page" as const) : ("true" as const)) : undefined,
      children,
    };
  });

  return (
    <HeaderShell>
      <div className="header-pill relative flex h-[4.5rem] w-full items-center gap-3">
        <Link href={localePath(locale, "home")} className="shrink-0 rounded-md">
          <Image src="/logo-spanglish.png" alt={t("home")} width={68} height={54} priority />
        </Link>

        <nav aria-label={t("label")} className="ml-2 hidden lg:block xl:ml-6">
          <ul className="flex items-center gap-0 xl:gap-1">
            {items.map((item) =>
              item.children ? (
                <NavDisclosure
                  key={item.key}
                  label={t(item.key)}
                  href={item.href}
                  toggleLabel={t(GROUP[item.key]?.toggle ?? "showLessons")}
                  tailClassName={GROUP[item.key]?.tail}
                  current={item.ariaCurrent}
                  items={item.children}
                />
              ) : (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    aria-current={item.ariaCurrent}
                    className="nav-link inline-flex min-h-11 items-center rounded-full px-2.5 lg:px-1.5 text-[0.7rem] font-bold tracking-[0.02em] xl:tracking-[0.05em] whitespace-nowrap text-ink uppercase xl:text-[0.85rem] no-underline decoration-brand-fuchsia decoration-[3px] transition-colors duration-200 hover:bg-ink/8 hover:underline aria-[current=page]:underline xl:px-3.5"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-3 lg:gap-1.5 xl:gap-3">
          <LocaleSwitch locale={locale} />
          <CartButton locale={locale} />
          <span className="hidden sm:block">
            <Link href={bookingPath(locale)} className={`${btnPrimary} !min-h-11 !px-5 !text-sm uppercase tracking-[0.04em] whitespace-nowrap lg:!px-3 xl:!px-5`}>
              {t("cta")}
            </Link>
          </span>
          {/* Perfil: compras y descargas de quien compró recursos (cuenta de la tienda). */}
          <Link
            href={localePath(locale, "myPurchases")}
            title={t("profile")}
            className="header-profile hidden size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink/15 text-ink no-underline transition-colors duration-200 hover:border-ink/40 hover:bg-ink/8 lg:inline-flex"
          >
            <UserIcon />
            <span className="sr-only">{t("profile")}</span>
          </Link>
          {/* Portal de alumnos (otra app): acceso con usuario y contraseña de la escuela. */}
          <a
            href={appLoginUrl(locale)}
            title={t("portalDesc")}
            className="hidden min-h-11 shrink-0 items-center rounded-md border-2 border-brand-purple bg-brand-purple px-3 xl:px-4 text-sm font-bold tracking-[0.04em] text-[#fff] uppercase no-underline transition-colors duration-200 hover:bg-brand-burgundy hover:border-brand-burgundy lg:inline-flex"
          >
            {t("portal")}
            <span className="sr-only"> ({t("portalDesc")})</span>
          </a>
          <MobileMenu
            label={t("menu")}
            closeLabel={t("closeMenu")}
            logo={
              <Link href={localePath(locale, "home")} className="rounded-md">
                <Image src="/logo-spanglish.png" alt={t("home")} width={68} height={54} />
              </Link>
            }
          >
            <nav aria-label={t("label")}>
              <ul className="flex flex-col">
                {items.map((item) => (
                  <li key={item.key} className="border-b border-on-structure/15 last:border-0">
                    {item.children ? (
                      <MobileNavGroup label={t(item.key)} current={item.current} items={item.children} />
                    ) : (
                      <Link
                        href={item.href}
                        aria-current={item.ariaCurrent}
                        className="flex min-h-14 items-center gap-3 rounded-md font-display text-2xl text-on-structure no-underline aria-[current=page]:text-brand-yellow"
                      >
                        {t(item.key)}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto flex flex-col gap-3 pt-8">
            <Link href={bookingPath(locale)} className={`${btnOnDark} w-full uppercase tracking-[0.04em]`}>
              {t("cta")}
            </Link>
            <Link href={localePath(locale, "myPurchases")} className={`${btnOnDarkOutline} w-full uppercase tracking-[0.04em]`}>
              <UserIcon className="size-[1.125rem]" />
              {t("profile")}
            </Link>
            <a href={appLoginUrl(locale)} className={`${btnOnDarkOutline} w-full uppercase tracking-[0.04em] !border-[#fff] !bg-[#fff] !text-brand-purple`}>
              {t("portal")}
              <span className="sr-only"> ({t("portalDesc")})</span>
            </a>
            </div>
          </MobileMenu>
        </div>
      </div>
    </HeaderShell>
  );
}
