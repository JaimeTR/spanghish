"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/routing";
import { productPath, type Product } from "@/lib/shop";
import { ArrowIcon, CartCheckIcon, CartPlusIcon } from "../icons";
import { PriceLine } from "./CartButton";
import { useCart } from "./CartProvider";

/** Pegatina "¡Oferta!": un bocadillo fucsia ladeado sobre la imagen. */
export function SaleBadge({ label }: { label: string }) {
  return (
    <span className="absolute top-3 left-3 z-10 -rotate-6 rounded-full bg-brand-fuchsia px-3.5 py-1.5 font-display text-lg leading-none text-on-primary shadow-[3px_3px_0_var(--brand-burgundy)]">
      {label}
    </span>
  );
}

/**
 * Tarjeta de producto de la tienda: imagen, nombre, precio de oferta y
 * "Añadir al carrito". Una unidad por producto: una vez añadido, el botón pasa
 * a "En el carrito" y abre el carrito.
 */
export function ProductCard({
  product,
  locale,
  headingLevel = 3,
}: {
  product: Product;
  locale: Locale;
  headingLevel?: 2 | 3;
}) {
  const t = useTranslations("shop");
  const { has, add, ready, setOpen } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const inCart = ready && has(product.id);
  const name = product.name[locale];
  const titleId = `product-${product.id}`;
  const Heading = headingLevel === 2 ? "h2" : "h3";

  return (
    <article
      aria-labelledby={titleId}
      className="shop-card group flex w-full flex-col"
    >
      <div className="shop-card__media relative overflow-hidden rounded-[1.75rem] bg-surface ring-2 ring-ink/10 transition-transform duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        {product.compareAtCents && <SaleBadge label={t("sale")} />}
        <Link href={productPath(locale, product.id)} tabIndex={-1} aria-hidden="true" className="relative block aspect-[4/3]">
          {product.image ? (
            <Image
              src={product.image.src}
              alt={
                product.alt?.[locale] ?? t(`products.${product.copyKey}.alt`)
              }
              fill
              sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 92vw"
              unoptimized={product.image.src.startsWith("http")}
              className="object-contain p-3 transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : null}
        </Link>
      </div>

      <div className="shop-card__body mt-5 flex flex-1 flex-col">
        <p className="shop-card__tag w-fit text-sm font-bold tracking-wide text-brand-purple uppercase">
          {t("type")}
        </p>
        <Heading
          id={titleId}
          className="mt-1 font-display text-[1.75rem] leading-[1.1] text-ink"
          lang={locale === "es" ? product.nameLang : undefined}
        >
          <Link href={productPath(locale, product.id)} className="text-ink no-underline hover:text-brand-purple hover:underline">
            {name}
          </Link>
        </Heading>
        <p className="mt-2 flex-1 leading-relaxed text-ink">
          {product.summary?.[locale] ??
            t(`products.${product.copyKey}.summary`)}
        </p>
        <Link
          href={productPath(locale, product.id)}
          aria-label={`${t("detail.more")}: ${name}`}
          className="mt-3 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-bold tracking-[0.04em] text-brand-purple uppercase no-underline hover:underline"
        >
          {t("detail.more")}
          <ArrowIcon />
        </Link>
        <div className="shop-card__cta mt-5 flex items-center justify-between gap-3">
          <PriceLine
            priceCents={product.priceCents}
            compareAtCents={product.compareAtCents}
            className="block font-display text-[2rem] leading-none [&_s]:font-sans [&_s]:text-xl [&_s]:font-bold"
          />
          {/* Un único botón de icono (el foco no se pierde al añadir): carrito con "+" y, ya añadido, carrito con ✓ que abre el carrito. */}
          <button
            type="button"
            disabled={!ready}
            onClick={() => {
              if (inCart) return setOpen(true);
              add(product.id);
              setJustAdded(true);
            }}
            aria-describedby={titleId}
            title={inCart ? t("viewCart") : t("add")}
            className={`inline-flex size-12 shrink-0 items-center justify-center rounded-full transition-[transform,background-color] duration-150 ease-out active:scale-95 disabled:cursor-wait motion-reduce:transition-none ${
              inCart
                ? `bg-brand-yellow text-ink ${justAdded ? "add-pop" : ""}`
                : "bg-primary text-on-primary hover:bg-primary-hover"
            }`}
          >
            {inCart ? (
              <CartCheckIcon className="size-6" />
            ) : (
              <CartPlusIcon className="size-6" />
            )}
            <span className="sr-only">
              {inCart ? `${t("added")} · ${t("viewCart")}` : t("add")}
            </span>
          </button>
          <p aria-live="polite" className="sr-only">
            {justAdded && inCart ? t("addedLabel", { name }) : ""}
          </p>
        </div>
      </div>
    </article>
  );
}
