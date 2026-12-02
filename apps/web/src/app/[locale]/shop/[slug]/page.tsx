import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CheckIcon } from "@/components/icons";
import { PageHero } from "@/components/PageHero";
import { PageShell } from "@/components/PageShell";
import { PriceLine } from "@/components/shop/CartButton";
import { AddToCartButton } from "@/components/shop/AddToCartButton";
import { ProductCard } from "@/components/shop/ProductCard";
import { ProductPreview } from "@/components/shop/ProductPreview";
import { container } from "@/components/styles";
import { isLocale, routing } from "@/i18n/routing";
import { localePath } from "@/lib/routes";
import { pageMetadata } from "@/lib/seo";
import { productPath, type Product } from "@/lib/shop";
import { getShopProducts } from "@/lib/shop-source";
import { breadcrumbJsonLd } from "@/lib/structured-data";

type Props = { params: Promise<{ locale: string; slug: string }> };

/** Un producto nuevo publicado en la administración tiene página sin volver a desplegar. */
export const dynamicParams = true;
// Literal: Next lo lee en tiempo de compilación (igual a PLATFORM_REVALIDATE_SECONDS).
export const revalidate = 300;

export async function generateStaticParams() {
  const products = await getShopProducts();
  return routing.locales.flatMap((locale) => products.map((p) => ({ locale, slug: p.id })));
}

async function loadProduct(slug: string): Promise<Product | undefined> {
  return (await getShopProducts()).find((p) => p.id === slug);
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const product = await loadProduct(slug);
  if (!product) return {};
  const t = await getTranslations({ locale, namespace: "shop" });
  const tm = await getTranslations({ locale, namespace: "meta" });
  const summary = product.summary?.[locale] || t(`products.${product.copyKey}.summary`);
  return pageMetadata({
    locale,
    route: "shop",
    subpath: product.id,
    title: t("detail.metaTitle", { name: product.name[locale] }),
    description: summary,
    ogAlt: tm("ogAlt"),
  });
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);
  const products = await getShopProducts();
  const product = products.find((p) => p.id === slug);
  if (!product) notFound();

  const t = await getTranslations({ locale, namespace: "shop" });
  const tn = await getTranslations({ locale, namespace: "nav" });
  const name = product.name[locale];
  const summary = product.summary?.[locale] || t(`products.${product.copyKey}.summary`);
  const alt = product.alt?.[locale] || t(`products.${product.copyKey}.alt`);
  const others = products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <PageShell
      locale={locale}
      route="shop"
      jsonLd={[
        breadcrumbJsonLd([
          { name: tn("homeCrumb"), path: localePath(locale, "home") },
          { name: tn("shop"), path: localePath(locale, "shop") },
          { name, path: productPath(locale, product.id) },
        ]),
      ]}
    >
      <PageHero
        image="none"
        tone="burgundy"
        crumbs={[
          { label: tn("homeCrumb"), href: localePath(locale, "home") },
          { label: tn("shop"), href: localePath(locale, "shop") },
          { label: name, href: productPath(locale, product.id) },
        ]}
        titleA={name}
        titleLang={locale === "es" ? product.nameLang : undefined}
        lead={<p>{t("type")}</p>}
      />

      <section className="bg-surface-sunken py-14 lg:py-20">
        <div className={`${container} grid items-start gap-10 lg:grid-cols-12 lg:gap-14`}>
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-lg border border-line bg-white p-4 shadow-[0_18px_40px_-24px_rgb(89_47_133/0.45)] sm:p-6">
              {product.compareAtCents ? (
                <span className="absolute top-4 left-4 z-10 rounded-md bg-brand-fuchsia px-3 py-1.5 text-sm font-bold tracking-[0.04em] text-[#fff] uppercase">
                  {t("sale")}
                </span>
              ) : null}
              <div className="relative aspect-[4/3]">
                {product.image ? (
                  <Image
                    src={product.image.src}
                    alt={alt}
                    fill
                    sizes="(min-width: 1024px) 34rem, 92vw"
                    unoptimized={product.image.src.startsWith("http")}
                    priority
                    className="object-contain"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Link href={localePath(locale, "shop")} className="inline-flex min-h-11 items-center gap-2 font-semibold text-brand-purple no-underline hover:underline">
              <span aria-hidden="true">←</span>
              {t("detail.back")}
            </Link>
            <p className="mt-2 text-sm font-bold tracking-wide text-brand-purple uppercase">{t("type")}</p>
            <h2 className="mt-1 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-tight text-ink" lang={locale === "es" ? product.nameLang : undefined}>
              {name}
            </h2>
            <PriceLine
              priceCents={product.priceCents}
              compareAtCents={product.compareAtCents}
              className="mt-4 block font-display text-[2.5rem] leading-none [&_s]:font-sans [&_s]:text-2xl [&_s]:font-bold"
            />
            <p className="mt-1 text-sm text-ink-muted">{t("detail.unit")}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <AddToCartButton productId={product.id} className="w-full sm:w-auto" />
            </div>

            <h3 className="mt-10 font-display text-xl text-ink">{t("detail.about")}</h3>
            <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-ink-muted">{summary}</p>

            <h3 className="mt-8 font-display text-xl text-ink">{t("detail.includesTitle")}</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {(["inc1", "inc2", "inc3"] as const).map((k) => (
                <li key={k} className="flex items-start gap-3 text-lg text-ink">
                  <span aria-hidden="true" className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-md bg-brand-purple text-[#fff]">
                    <CheckIcon className="size-4" />
                  </span>
                  {t(`detail.${k}`)}
                </li>
              ))}
            </ul>

            <div className="mt-8 rounded-lg border border-line bg-white p-5 shadow-sm">
              <p className="font-display text-lg text-brand-purple">{t("detail.payTitle")}</p>
              <p className="mt-1 text-ink-muted">{t("detail.payBody")}</p>
            </div>
          </div>
        </div>
      </section>

      <ProductPreview locale={locale} previews={product.previews} videoUrl={product.videoUrl} alt={name} />

      {others.length > 0 && (
        <section aria-labelledby="others-title" className="bg-surface-sunken py-16 lg:py-20">
          <div className={container}>
            <h2 id="others-title" className="font-display text-[clamp(1.75rem,3.4vw,2.25rem)] leading-tight text-ink">
              {t("detail.otherTitle")}
            </h2>
            <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((p) => (
                <li key={p.id} className="flex">
                  <ProductCard product={p} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </PageShell>
  );
}
