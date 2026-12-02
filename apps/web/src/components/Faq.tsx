import { SectionQuestion, type BubbleTone } from "./Bubble";
import { container } from "./styles";

/**
 * Preguntas frecuentes como acordeón: cada pregunta es una tarjeta que se abre
 * y se cierra (<details> nativo: teclado y lectores de pantalla sin JS) y solo
 * una está abierta a la vez (atributo `name`). La primera arranca abierta para
 * que se entienda cómo funciona. En /faq se repite un bloque por tema: `id`
 * distingue cada uno y `className` alterna el color del campo.
 */
export function Faq({
  title,
  items,
  id = "faq",
  tone = "purple",
  className = "bg-cream",
}: {
  title: string;
  items: { key: string; q: string; a: string }[];
  id?: string;
  tone?: BubbleTone;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`py-20 lg:py-28 ${className}`}>
      <div className={`${container} grid gap-12 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <SectionQuestion id={`${id}-title`} tone={tone} tail="left" className="lg:sticky lg:top-28">
            {title}
          </SectionQuestion>
        </div>
        <ul className="flex flex-col gap-3 lg:col-span-8">
          {items.map((item, i) => (
            <li key={item.key} className="max-w-[48rem]">
              <details name={id} open={i === 0} className="faq-item group rounded-lg border border-line bg-white shadow-sm">
                <summary className="faq-summary flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 sm:px-6">
                  <h3 className="font-display text-[clamp(1.1rem,2.4vw,1.3rem)] leading-snug text-ink">{item.q}</h3>
                  <span aria-hidden="true" className="faq-toggle flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-purple/10 text-brand-purple">
                    <svg viewBox="0 0 20 20" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 8l5 5 5-5" />
                    </svg>
                  </span>
                </summary>
                <div className="faq-answer px-5 pb-5 text-lg leading-relaxed text-ink-muted sm:px-6">{item.a}</div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
