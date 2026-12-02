"use client";

import { FC, useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon, Link01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { useAccess } from "@/components/auth/useAccess";
import { canAccess } from "@/models/access";
import { buildAudienceFields, type AudienceField } from "@/components/audience/fieldCatalog";
import { useFilterValueLabel } from "@/components/audience/hooks/useFilterValueLabel";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";

type Props = {
  /** The link: this page's address with the state on screen. */
  href: () => string;
  /** The page's own sentence over the summary — "The link opens the calendar / the list as you see it now:". */
  description: string;
  /** What the link keeps: the view's pill, the filter chips, the page's own (the calendar's period). */
  children: ReactNode;
};

/** A chip of the summary: outlined, 32 high, the value in ink. */
export const shareChipClass =
  "inline-flex h-8 items-center gap-1.5 rounded-pill border border-field bg-card px-3 text-label font-normal text-tertiary";

/**
 * Share this view — the calendar's N10c / N10d and People's H12 / H13, one component (the People round's B1): a small
 * window under Share, right edges aligned — "Share this view", the page's sentence, what the link keeps, "People see
 * only what they have access to." and **Copy link**; after copying, the toast "Link copied". The link carries no right:
 * the receiver's own access decides what it shows them.
 */
export const ShareViewPopover: FC<Props> = ({ href, description, children }) => {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(href(), window.location.origin).toString());
      setOpen(false);
      showSuccess(t("shareView.copied"));
    } catch {
      // A browser that refuses the clipboard says so in its own words ("Write permission denied"); the reader gets
      // ours. The page keeps its state in the address bar, so the same link is there to copy by hand.
      showError(new Error(t("shareView.copyFailed")));
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="secondary">
          <Icon icon={Link01Icon} size="sm" />
          {t("shareView.button")}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="flex w-90 flex-col gap-3 rounded-card p-4">
        <p className="font-heading text-card-title text-primary">{t("shareView.title")}</p>
        <p className="text-body text-secondary">{description}</p>
        <div className="flex flex-wrap gap-1.5">{children}</div>
        <p className="text-label font-normal text-tertiary">{t("shareView.access")}</p>
        <div>
          <Button type="button" size="sm" onClick={() => void copy()}>
            <Icon icon={Copy01Icon} size="sm" />
            {t("shareView.copy")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/** The picked view's pill in the summary. */
export const ShareViewPill: FC<{ name: string }> = ({ name }) => (
  <span className="inline-flex h-8 items-center rounded-pill bg-accent-subtle px-3 text-label font-semibold text-accent-text">
    {name}
  </span>
);

/** Every condition of the link, read only — "Team **Design**" — named through the reader's own field catalogue. */
export const ShareFilterChips: FC<{ fields: FieldDTO[] | undefined; filters: FilterDTO[] }> = ({ fields, filters }) => {
  const { access } = useAccess();
  const catalog = useMemo(
    () => buildAudienceFields(fields, (resource) => canAccess({ access, resource, action: "VIEW" })),
    [fields, access],
  );
  return (
    <>
      {filters.map((filter, i) => (
        <ShareFilterChip
          key={`${filter.field}-${i}`}
          filter={filter}
          field={catalog.find((f) => f.key === filter.field) ?? null}
          dto={fields?.find((f) => f.id === filter.field) ?? null}
        />
      ))}
    </>
  );
};

/** One condition as the link keeps it: "Team **Design**", read only. */
export const ShareFilterChip: FC<{ filter: FilterDTO; field: AudienceField | null; dto: FieldDTO | null }> = ({
  filter,
  field,
  dto,
}) => {
  const tAccess = useTranslations("access");
  const value = useFilterValueLabel(field, dto, filter);
  const plainIs = filter.op === "eq" || filter.op === "in";
  return (
    <span className={shareChipClass}>
      {field?.label ?? filter.field}
      {plainIs ? null : ` ${tAccess(`audience.operatorWords.${filter.op}`)}`}
      <b className="max-w-40 truncate font-medium text-primary">{value}</b>
    </span>
  );
};
