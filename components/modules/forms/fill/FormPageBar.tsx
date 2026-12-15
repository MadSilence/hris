"use client";

import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { previousScreen } from "@/lib/navigation/backTrail";
import type { FormLook } from "@/models/forms";
import { FormIconTile } from "../shared";

/**
 * The bar over a form being answered or previewed: back to wherever the person came from — the page they open it
 * from varies (the Inbox, an email, a profile) — or, opened directly, to `fallback`.
 */
export function FormPageBar({ look, name, fallback, note, actions }: {
  look: FormLook | null;
  name: string | null;
  fallback: string;
  /** After the name: "Due …", or the preview's tag and line. */
  note?: ReactNode;
  actions?: ReactNode;
}) {
  const t = useTranslations("formsFill");
  const router = useRouter();
  const back = () => (previousScreen() ? router.back() : router.push(fallback));
  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-divider bg-page px-3 sm:h-16 sm:px-6">
      <button
        type="button"
        onClick={back}
        aria-label={t("back")}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
      >
        <Icon icon={ArrowLeft01Icon} size="sm" />
      </button>
      {look && <FormIconTile colour={look.colour} icon={look.icon} size="sm" />}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {name !== null && <h1 className="truncate text-section-title text-primary">{name}</h1>}
        {note}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
