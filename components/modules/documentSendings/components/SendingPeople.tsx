"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Clock01Icon, Loading03Icon, Notification03Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import type { DocumentSendingDTO, SendingPeopleShow, SendingPersonRow, SendingPersonState } from "@/api/modules/documentSendings/dto";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/desact/table";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { isRowClick } from "@/components/modules/documents/components/DocumentPieces";
import { FilterChip } from "@/components/ui/FilterChip";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { cn } from "@/lib/cn";
import { useShortDates } from "@/lib/date";
import { useSendingRecipients } from "../hooks";
import { LoadMore } from "@/components/ui/LoadMore";

const STATE_LOOK: Record<SendingPersonState, { status: React.ComponentProps<typeof StatusBadge>["status"]; icon?: IconSvgElement }> = {
  SENDING: { status: "in-progress", icon: Loading03Icon },
  WAITING: { status: "inactive", icon: Clock01Icon },
  SIGNED: { status: "approved", icon: Tick02Icon },
  DECLINED: { status: "declined" },
  EXPIRED: { status: "declined" },
  CANCELLED: { status: "inactive" },
  SKIPPED: { status: "pending" },
};

/** Who has the document, A–Z and in parts: signed or not. A row opens that person's own copy. */
export const SendingPeople: React.FC<{
  sending: Pick<DocumentSendingDTO, "id" | "signed" | "mayManage">;
  /** Everybody it reached who has not signed. */
  notSigned: number;
  /** Being reminded, or reminded just now, by the person's id. */
  reminding: ReadonlySet<string>;
  reminded: (personId: string) => boolean;
  onRemind: (row: SendingPersonRow) => void;
  onOpen: (row: SendingPersonRow) => void;
}> = ({ sending, notSigned, reminding, reminded, onRemind, onOpen }) => {
  const t = useTranslations("documentSendings.page.people");
  const tPage = useTranslations("documentSendings.page");
  const dates = useShortDates();
  const [show, setShow] = React.useState<SendingPeopleShow>("ALL");
  const [query, setQuery] = React.useState("");
  const q = useDebouncedValue(query.trim(), 250);
  const people = useSendingRecipients(sending.id, show, q);
  const rows = people.data?.pages.flatMap((page) => page.rows) ?? [];
  const { fetchNextPage } = people;
  const more = React.useCallback(() => void fetchNextPage(), [fetchNextPage]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-[280px] max-sm:w-full">
          <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("search")} aria-label={t("search")} className="pl-9" />
        </div>
        <FilterChip selected={show === "ALL"} noCheck onClick={() => setShow("ALL")}>{t("all")}</FilterChip>
        <FilterChip selected={show === "NOT_SIGNED"} count={notSigned} onClick={() => setShow("NOT_SIGNED")}>{t("notSigned")}</FilterChip>
        <FilterChip selected={show === "SIGNED"} count={sending.signed} onClick={() => setShow("SIGNED")}>{t("signed")}</FilterChip>
      </div>
      {people.isError ? (
        <ErrorState compact error={people.error} title={tPage("error")} onRetry={() => void people.refetch()} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("person")}</TableHead>
                <TableHead>{t("team")}</TableHead>
                <TableHead>{t("status")}</TableHead>
                <TableHead>{t("signedOn")}</TableHead>
                <TableHead className="w-36" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {people.isLoading
                ? [0, 1, 2, 3, 4].map((i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={5}><Skeleton className="h-9 w-full" /></TableCell>
                    </TableRow>
                  ))
                : rows.map((row) => {
                    const name = row.person?.name ?? t("former");
                    const opens = Boolean(row.person && row.envelopeId);
                    const look = STATE_LOOK[row.state];
                    return (
                      <TableRow key={row.id} className={cn("group", opens && "cursor-pointer")} onClick={(ev) => opens && isRowClick(ev) && onOpen(row)}>
                        <TableCell>
                          <span className="flex min-w-0 items-center gap-3">
                            <PersonAvatar name={name} avatarUrl={row.person?.avatarUrl} size={32} />
                            <span className="flex min-w-0 flex-col items-start">
                              {opens ? (
                                <button
                                  type="button"
                                  aria-label={t("openNamed", { name })}
                                  onClick={() => onOpen(row)}
                                  className="max-w-full truncate rounded-control text-body font-semibold text-primary outline-none hover:underline focus-visible:shadow-focus"
                                >
                                  {name}
                                </button>
                              ) : (
                                <span className="max-w-full truncate text-body font-semibold text-primary">{name}</span>
                              )}
                              {row.person?.jobTitle && <span className="max-w-full truncate text-label font-normal text-tertiary">{row.person.jobTitle}</span>}
                            </span>
                          </span>
                        </TableCell>
                        <TableCell className="text-secondary">{row.person?.team ?? "—"}</TableCell>
                        <TableCell>
                          <StatusBadge status={look.status} icon={look.icon} label={t(`state.${row.state}`)} />
                        </TableCell>
                        <TableCell className="text-secondary tabular-nums">{row.signedAt ? dates.date(row.signedAt, { weekday: true }) : "—"}</TableCell>
                        <TableCell className="text-right">
                          {sending.mayManage && row.remindable && row.person && !reminded(row.person.id) && (
                            <span className="opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100 max-sm:opacity-100">
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                aria-label={t("remindNamed", { name })}
                                loading={reminding.has(row.person.id)}
                                onClick={() => onRemind(row)}
                              >
                                <Icon icon={Notification03Icon} size="sm" />
                                {t("remind")}
                              </Button>
                            </span>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
              {!people.isLoading && rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-body text-tertiary">
                    {q ? t("noMatch", { query: q }) : t("nobody")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          {people.hasNextPage && <LoadMore label={t("loadMore")} busy={people.isFetchingNextPage} onReach={more} />}
        </>
      )}
    </div>
  );
};
