"use client";

import { FC } from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import type { AudienceField } from "@/components/audience/fieldCatalog";
import {
  ShareFilterChip,
  ShareFilterChips,
  ShareViewPill,
  ShareViewPopover,
  shareChipClass,
} from "@/components/ui/SavedViews";
import type { FieldDTO, FilterDTO } from "@/models/user/fields";
import type { BoardScale } from "@/components/modules/calendar/lib/boardGeometry";

type Props = {
  /** The link: this page's address with the state on screen. */
  href: () => string;
  /** The picked view's name, when a view is picked. */
  viewName: string | null;
  fields: FieldDTO[] | undefined;
  filters: FilterDTO[];
  personField: AudienceField;
  person: string | null;
  scale: BoardScale;
  /** The first day on screen. */
  from: string;
};

/**
 * Share (N10c, N10d): the shared Share this view (`components/ui/SavedViews`), with what the calendar's link keeps —
 * the view's pill, the filter chips, the one person, "Month · from 12 Nov".
 */
export const CompanyCalendarShare: FC<Props> = ({ href, viewName, fields, filters, personField, person, scale, from }) => {
  const t = useTranslations("calendar");
  const shortDates = useShortDates();

  return (
    <ShareViewPopover href={href} description={t("share.keeps")}>
      {viewName ? <ShareViewPill name={viewName} /> : null}
      <ShareFilterChips fields={fields} filters={filters} />
      {person ? <ShareFilterChip filter={{ field: "person", op: "eq", value: person }} field={personField} dto={null} /> : null}
      <span className={shareChipClass}>
        {t.rich("share.period", {
          scale,
          date: shortDates.date(from, { hideYear: true }),
          b: (text) => <b className="font-medium text-primary">{text}</b>,
        })}
      </span>
    </ShareViewPopover>
  );
};
