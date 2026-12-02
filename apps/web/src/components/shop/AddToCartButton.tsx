"use client";

import { useTranslations } from "next-intl";
import { CartCheckIcon, CartPlusIcon } from "../icons";
import { useCart } from "./CartProvider";

/** "Añadir al carrito" con texto, para la página de detalle: ya añadido, abre el carrito. */
export function AddToCartButton({ productId, className = "" }: { productId: string; className?: string }) {
  const t = useTranslations("shop");
  const { has, add, ready, setOpen } = useCart();
  const inCart = ready && has(productId);
  return (
    <button
      type="button"
      disabled={!ready}
      onClick={() => (inCart ? setOpen(true) : add(productId))}
      className={`btn inline-flex min-h-14 items-center justify-center gap-3 rounded-md px-7 text-base font-bold tracking-[0.04em] uppercase transition-colors disabled:cursor-wait ${
        inCart ? "bg-brand-purple text-[#fff]" : "bg-brand-fuchsia text-[#fff] hover:bg-brand-burgundy"
      } ${className}`}
    >
      {inCart ? <CartCheckIcon className="size-6" /> : <CartPlusIcon className="size-6" />}
      {inCart ? t("viewCart") : t("add")}
    </button>
  );
}
