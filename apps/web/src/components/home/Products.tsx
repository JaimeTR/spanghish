import Link from "next/link";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getShopProducts } from "@/lib/shop-source";
import { localePath } from "@/lib/routes";
import { SectionQuestion } from "../Bubble";
import { ArrowIcon } from "../icons";
import { ProductPreviews } from "../shop/ProductPreviews";
import { btnInk, container } from "../styles";

/** Materiales a la venta, con añadir al carrito directo (mismo texto que /resources). */
export async function Products({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale, namespace: "page.resources.materials" });
  const products = await getShopProducts();
  if (products.length === 0) return null;
  return (
    <section id="materials" aria-labelledby="home-materials-title" className="bg-brand-yellow py-20 lg:py-24">
      <div className={container}>
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionQuestion id="home-materials-title" tone="white" tail="left">
              {t("question")}
            </SectionQuestion>
            <p className="mt-8 max-w-[38rem] text-lg leading-relaxed text-ink">{t("body")}</p>
          </div>
          <div className="flex lg:col-span-4 lg:justify-end">
            <Link href={localePath(locale, "shop")} className={btnInk}>
              {t("cta")}
              <ArrowIcon />
            </Link>
          </div>
        </div>
        <ProductPreviews locale={locale} products={products} />
      </div>
    </section>
  );
}
