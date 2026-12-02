import { useTranslations } from "next-intl";
import { AlignLeft, BadgePercent, DollarSign, Folder, Languages, Layers, Link2, Lock, Mail, Phone, Tag, Type, User } from "lucide-react";
import { cloneElement, type ReactElement, type ReactNode } from "react";
import { labelClass } from "@/components/form-styles";
import type { FormErrorKey } from "@/lib/forms";

const ic = "size-[1.125rem]";
/** Icono a la izquierda del campo, según su nombre (los campos que no están aquí van sin icono). */
const FIELD_ICONS: Record<string, ReactNode> = {
  slug: <Link2 className={ic} />,
  category: <Folder className={ic} />,
  accessLevel: <Lock className={ic} />,
  levelId: <Layers className={ic} />,
  titleEs: <Type className={ic} />,
  titleEn: <Type className={ic} />,
  summaryEs: <AlignLeft className={ic} />,
  summaryEn: <AlignLeft className={ic} />,
  nameEs: <Tag className={ic} />,
  nameEn: <Tag className={ic} />,
  price: <DollarSign className={ic} />,
  compareAt: <BadgePercent className={ic} />,
  email: <Mail className={ic} />,
  phone: <Phone className={ic} />,
  name: <User className={ic} />,
  fullName: <User className={ic} />,
  language: <Languages className={ic} />,
};

type ControlProps = {
  className?: string;
  id?: string;
  name?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
};

/**
 * Etiqueta + control + ayuda + error. El control (input/select/textarea) recibe
 * id y name = `name`, `aria-invalid` si hay error y `aria-describedby` con la
 * ayuda y el error, para que el lector de pantalla los anuncie.
 */
export function Field({
  name,
  label,
  error,
  hint,
  idPrefix = "field-",
  children,
}: {
  name: string;
  label: string;
  error?: FormErrorKey;
  hint?: string;
  /** Prefijo del id cuando hay varios formularios iguales en la página. */
  idPrefix?: string;
  children: ReactElement<ControlProps>;
}) {
  const t = useTranslations("forms.errors");
  const id = `${idPrefix}${name}`;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  const icon = FIELD_ICONS[name];

  return (
    <div>
      <label htmlFor={id} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        {icon ? (
          <span aria-hidden="true" className="pointer-events-none absolute top-[1.55rem] left-3 -translate-y-1/2 text-brand-purple">
            {icon}
          </span>
        ) : null}
        {cloneElement(children, {
          id,
          name,
          className: `${children.props.className ?? ""}${icon ? " field-with-icon" : ""}`.trim() || undefined,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
        })}
      </div>
      {hint ? (
        <p id={hintId} className="mt-1 text-sm text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="mt-1 text-sm font-semibold text-danger">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}
