"use client";

import { firstWordOf } from "@/models/user/personName";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ErrorState } from "@/components/feedback/ErrorState";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { useMayChange } from "@/components/auth/useMayChange";
import { FilterChip } from "@/components/ui/FilterChip";
import { MovingBlock } from "@/components/ui/ListMotion";
import { SearchBox } from "@/components/ui/SearchBox";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { answered } from "@/lib/errors/answered";
import { messageForError } from "@/lib/errors/errorMessages";
import { useDisplayLocale, useShortDates, isoToday, localToday } from "@/lib/date";
import type { SendingRow } from "@/models/forms";
import { closeSendingAction, moveSendingDueAction, reopenSendingAction } from "../actions";
import { useInvalidateForms, useSendings } from "../hooks";
import { DueDateDialog } from "./DueDateDialog";
import { SentRow } from "./SentRow";
import { useSendingName } from "../shared";
import { filterSendings, groupByMonth, isOpen, needsNewDate, statusOf, type SentFilter } from "./sentRows";

export const sendingHref = (id: string) => `/forms/sent/${id}`;

/** Every sending, by the month it went out; a row opens its answers. */
export function SentContainer() {
  const t = useTranslations("forms");
  const router = useRouter();
  const locale = useDisplayLocale();
  const dates = useShortDates();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<SentFilter>("ALL");
  const [dating, setDating] = useState<{ row: SendingRow; reopen: boolean } | null>(null);

  const { data, isLoading, error, refetch } = useSendings();
  const invalidate = useInvalidateForms();
  const mayChange = useMayChange("FORMS.FORM");

  const all = useMemo(() => data ?? [], [data]);
  const openCount = all.filter(isOpen).length;
  const groups = useMemo(() => groupByMonth(filterSendings(all, filter, query)), [all, filter, query]);
  const today = localToday();

  // Many languages write a month in lower case on its own; a heading starts with a capital.
  const monthTitle = (month: string) => {
    const text = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(new Date(`${month}-01T00:00:00`));
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  };
  const nameOf = useSendingName();
  const formatDate = (iso: string, weekday = false) => dates.date(iso, { weekday });

  const remind = (row: SendingRow) =>
    void holdWithUndo({
      kind: "FORM_REMIND",
      targetId: row.id,
      message:
        row.to === "PERSON" && row.person
          ? t("sent.remindedOne", { name: firstWordOf(row.person.name) })
          : t("sent.remindedMany", { count: row.remindable }),
      invalidate,
    });

  const close = async (row: SendingRow) => {
    const res = await closeSendingAction(row.id);
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      return;
    }
    await invalidate();
    showUndoToast({
      message: t("sent.closedToast", { name: nameOf(row) }),
      onUndo: async () => {
        const back = await reopenSendingAction(row.id);
        if (back.status !== ActionStatus.SUCCESS) showActionError(back);
        await invalidate();
      },
    });
  };

  const reopen = async (row: SendingRow) => {
    if (needsNewDate(row, isoToday())) {
      setDating({ row, reopen: true });
      return;
    }
    const res = await reopenSendingAction(row.id);
    if (res.status !== ActionStatus.SUCCESS) showActionError(res);
    else showSuccess(t("sent.reopenedToast", { name: nameOf(row) }));
    await invalidate();
  };

  const saveDate = async (dueOn: string): Promise<string | null> => {
    if (!dating) return null;
    const { row, reopen: reopening } = dating;
    const res = await answered(reopening ? reopenSendingAction(row.id, dueOn) : moveSendingDueAction(row.id, dueOn));
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? messageForError(null);
    setDating(null);
    showSuccess(reopening ? t("sent.reopenedToast", { name: nameOf(row) }) : t("sent.dueMovedToast", { date: formatDate(dueOn, true) }));
    await invalidate();
    return null;
  };

  return (
    <div>
      <div className="mb-1 space-y-3">
        <SearchBox searchIn={{ name: t("layout.tabs.sent").toLocaleLowerCase() }} size="md" value={query} onChange={setQuery} className="w-70" />
        <div className="flex flex-wrap items-center gap-2">
          <FilterChip selected={filter === "ALL"} tone="accent" onClick={() => setFilter("ALL")}>
            {t("page.all")}
          </FilterChip>
          <FilterChip selected={filter === "OPEN"} tone="accent" count={openCount} onClick={() => setFilter("OPEN")}>
            {t("sent.open")}
          </FilterChip>
          <FilterChip selected={filter === "CLOSED"} tone="accent" count={all.length - openCount} onClick={() => setFilter("CLOSED")}>
            {t("sent.closed")}
          </FilterChip>
        </div>
      </div>

      {error ? (
        <ErrorState error={error} title={t("sent.error")} onRetry={() => void refetch()} />
      ) : isLoading ? (
        <ul className="space-y-1" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <li key={i} className="flex h-16 items-center gap-4 border-b border-divider px-2">
              <div className="size-9 shimmer rounded-popover bg-mist" />
              <div className="h-4 w-48 shimmer rounded-tag bg-mist" />
              <div className="ml-auto h-3 w-28 shimmer rounded-tag bg-mist" />
            </li>
          ))}
        </ul>
      ) : all.length === 0 ? (
        <EmptyState scene="forms" title={t("sent.empty.title")} description={t("sent.empty.description")} />
      ) : groups.length === 0 ? (
        query.trim() ? (
          <NoResults title={t("sent.noResults.title", { query: query.trim() })} hint={t("sent.noResults.description")} />
        ) : (
          <NoResults title={t("sent.noResults.filterTitle")} hint={t("sent.noResults.filterDescription")} />
        )
      ) : (
        <MovingBlock view={`${query} ${filter}`}>
        {groups.map((group) => (
          <section key={group.month}>
            <h2 className="pt-5 pb-2 text-label font-semibold text-tertiary">{monthTitle(group.month)}</h2>
            <ul>
              {group.rows.map((row) => (
                <SentRow
                  key={row.id}
                  row={row}
                  name={nameOf(row)}
                  status={statusOf(row, today)}
                  formatDate={formatDate}
                  canEdit={mayChange(row.sentBy)}
                  onOpen={() => router.push(sendingHref(row.id))}
                  onRemind={() => remind(row)}
                  onMoveDue={() => setDating({ row, reopen: false })}
                  onReopen={() => void reopen(row)}
                  onClose={() => void close(row)}
                />
              ))}
            </ul>
          </section>
        ))}
        </MovingBlock>
      )}
      {dating && (
        <DueDateDialog
          title={
            dating.reopen
              ? t("sent.dueDialog.reopenTitle", { name: nameOf(dating.row) })
              : t(dating.row.dueOn ? "sent.menu.changeDue" : "sent.menu.setDue")
          }
          description={t(dating.reopen ? "sent.dueDialog.reopenLine" : dating.row.fromProcess ? "sent.dueDialog.processLine" : "sent.dueDialog.line")}
          submitLabel={dating.reopen ? t("sent.menu.reopen") : t("sent.dueDialog.save")}
          initial={dating.reopen ? "" : dating.row.dueOn ?? ""}
          onSubmit={saveDate}
          onClose={() => setDating(null)}
        />
      )}
    </div>
  );
}
