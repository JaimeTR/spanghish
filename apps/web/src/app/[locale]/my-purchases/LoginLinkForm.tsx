"use client";

import { useActionState } from "react";
import { ArrowIcon, CheckIcon, MailIcon } from "@/components/icons";
import { sendLoginLink, type LoginLinkState } from "./actions";

type Labels = { email: string; submit: string; sent: string; invalid: string; failed: string };

export function LoginLinkForm({ locale, labels, buttonClass }: { locale: string; labels: Labels; buttonClass: string }) {
  const [state, action, pending] = useActionState<LoginLinkState, FormData>(sendLoginLink, { status: "idle" });
  if (state.status === "sent") {
    return (
      <div role="status" className="flex items-start gap-4 rounded-lg border border-line bg-white p-5 shadow-sm">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-purple text-white">
          <CheckIcon className="size-5" />
        </span>
        <p className="text-lg font-semibold text-ink">{labels.sent}</p>
      </div>
    );
  }
  return (
    <form action={action} className="flex flex-col gap-3">
      <input type="hidden" name="locale" value={locale} />
      <label htmlFor="purchases-email" className="font-semibold text-ink">{labels.email}</label>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brand-purple">
          <MailIcon />
        </span>
        <input
          id="purchases-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="nombre@correo.com"
          className="min-h-12 w-full rounded-md border border-line bg-white pr-3 pl-11 text-lg text-ink outline-none transition-shadow focus:border-brand-purple focus:ring-4 focus:ring-brand-purple/20"
        />
      </div>
      {state.status === "invalid" || state.status === "failed" ? (
        <p role="alert" className="font-semibold text-brand-burgundy">{state.status === "invalid" ? labels.invalid : labels.failed}</p>
      ) : null}
      <button type="submit" disabled={pending} className={`${buttonClass} w-full justify-center disabled:opacity-70`}>
        {labels.submit}
        <ArrowIcon />
      </button>
    </form>
  );
}
