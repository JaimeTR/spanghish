import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

/**
 * Cualquier ruta desconocida bajo un idioma (/es/nope) cae aquí y muestra la
 * 404 de marca ([locale]/not-found.tsx) con estado HTTP 404. Las URL sin
 * idioma (/zzz) las redirige antes el proxy a /es/zzz.
 */
/** Sin esto, la 404 hereda el título de la portada. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "notFound" });
  return { title: { absolute: t("metaTitle") } };
}

export default function CatchAll() {
  notFound();
}
