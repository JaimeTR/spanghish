import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { container } from "@/components/styles";

function embed(url: string): { kind: "iframe" | "video"; src: string } | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}` };
    if (host === "youtube.com" || host === "m.youtube.com") {
      const id = u.searchParams.get("v") ?? u.pathname.split("/").pop();
      return id ? { kind: "iframe", src: `https://www.youtube-nocookie.com/embed/${id}` } : null;
    }
    if (host === "vimeo.com") return { kind: "iframe", src: `https://player.vimeo.com/video/${u.pathname.split("/").pop()}` };
    if (/\.(mp4|webm)$/i.test(u.pathname)) return { kind: "video", src: url };
  } catch {}
  return null;
}

/** Vídeo y páginas de muestra: la primera visible, el resto borroso y bloqueado hasta comprar. */
export async function ProductPreview({ locale, previews = [], videoUrl, alt }: { locale: string; previews?: string[]; videoUrl?: string; alt: string }) {
  const media = videoUrl ? embed(videoUrl) : null;
  if (!media && previews.length === 0) return null;
  const t = await getTranslations({ locale, namespace: "shop.detail" });
  const locked = previews.length - 1;
  return (
    <section aria-labelledby="preview-title" className="bg-cream py-14 lg:py-20">
      <div className={container}>
        <h2 id="preview-title" className="font-display text-[clamp(1.75rem,3.4vw,2.25rem)] leading-tight text-ink">
          {t("previewTitle")}
        </h2>
        <p className="mt-2 text-lg text-ink-muted">{t("previewLead")}</p>

        {media ? (
          <div className="mt-8 aspect-video max-w-3xl overflow-hidden rounded-lg border border-line bg-black shadow-sm">
            {media.kind === "iframe" ? (
              <iframe src={media.src} title={t("videoTitle")} loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className="size-full border-0" />
            ) : (
              <video src={media.src} controls preload="metadata" className="size-full" />
            )}
          </div>
        ) : null}

        {previews.length > 0 ? (
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {previews.map((src, i) => (
              <li key={src} className="relative overflow-hidden rounded-lg border border-line bg-white shadow-sm">
                <div className="relative aspect-[3/4]">
                  <Image
                    src={src}
                    alt={i === 0 ? `${alt} — ${t("page", { n: 1 })}` : ""}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 45vw, 92vw"
                    className={`object-contain ${i === 0 ? "" : "scale-110 blur-md select-none"}`}
                    draggable={false}
                  />
                  {i > 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/45 text-brand-purple" aria-hidden="true">
                      <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="4" y="11" width="16" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                      <span className="text-sm font-bold tracking-wide uppercase">{t("locked")}</span>
                    </div>
                  ) : null}
                </div>
                <p className="border-t border-line px-3 py-2 text-sm font-semibold text-ink-muted">
                  {t("page", { n: i + 1 })}
                  {i > 0 ? <span className="sr-only"> — {t("locked")}</span> : null}
                </p>
              </li>
            ))}
          </ul>
        ) : null}
        {locked > 0 ? <p className="mt-6 font-display text-lg text-brand-purple">{t("lockedCta", { n: locked })}</p> : null}
      </div>
    </section>
  );
}
