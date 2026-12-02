import type { Locale } from "@/i18n/routing";
import type { Product } from "@/lib/shop";
import { ProductCard } from "./ProductCard";

/**
 * Materiales en /resources: la misma tarjeta que la tienda, con "añadir al
 * carrito" directo (el carrito y el pago funcionan en cualquier página).
 */
export function ProductPreviews({ locale, products }: { locale: Locale; products: readonly Product[] }) {
  return (
    <ul className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <li key={p.id} className="flex">
          <ProductCard product={p} locale={locale} />
        </li>
      ))}
    </ul>
  );
}
