"use client";

import { postHref } from "@/lib/navigation/postLink";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { File01Icon, Megaphone01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ListError } from "@/components/ui/PeoplePicker";
import { cn } from "@/lib/cn";
import { useHubSearch } from "../hooks";
import { useHint } from "@/components/modules/hints";

type Row = { key: string; group: "pages" | "news"; label: string; detail?: string | null; run: () => void };

/**
 * The hub's search: **Pages** and **News** from the hub's search over what the reader may see. A plain search —
 * AI on these pages is the panel's, reached by the tab like everywhere. `pagesOnly` searches handbook pages alone.
 */
export const HubSearchBox: React.FC<{
  placeholder: string;
  pagesOnly?: boolean;
  /** The field-sized box of a list page, not the hub home's hero search. */
  compact?: boolean;
  className?: string;
}> = ({ placeholder, pagesOnly = false, compact = false, className }) => {
  const t = useTranslations("hub");
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState("");
  const [active, setActive] = React.useState(-1);
  const root = React.useRef<HTMLDivElement>(null);
  const hint = useHint("hub-search", !compact && !pagesOnly);
  const listId = React.useId();
  const term = text.trim();
  const search = useHubSearch(term, pagesOnly);

  React.useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (root.current && !root.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const rows: Row[] = React.useMemo(() => {
    if (term.length < 2) return [];
    const pages = (search.data?.pages ?? []).slice(0, 5).map(
      (hit): Row => ({ key: `page-${hit.id}`, group: "pages", label: hit.title, detail: hit.context, run: () => router.push(`/hub/handbook/${hit.id}`) }),
    );
    const news = pagesOnly
      ? []
      : (search.data?.posts ?? []).slice(0, 4).map(
          (hit): Row => ({ key: `post-${hit.id}`, group: "news", label: hit.title, detail: hit.context, run: () => router.push(postHref(hit.id), { scroll: false }) }),
        );
    return [...pages, ...news];
  }, [term, search.data, pagesOnly, router]);

  const runRow = (row: Row) => {
    setOpen(false);
    setActive(-1);
    row.run();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (event.key === "ArrowDown" && rows.length > 0) {
      event.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % rows.length);
      return;
    }
    if (event.key === "ArrowUp" && rows.length > 0) {
      event.preventDefault();
      setActive((i) => (i <= 0 ? rows.length - 1 : i - 1));
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      // The rows are still those of the words before.
      if (search.isPlaceholderData) return;
      if (active >= 0 && rows[active]) runRow(rows[active]);
      else if (rows[0]) runRow(rows[0]);
    }
  };

  const groups: { id: Row["group"]; label: string }[] = [
    { id: "pages", label: t("search.groups.pages") },
    { id: "news", label: t("search.groups.news") },
  ];
  const found = rows.length > 0;
  const failed = search.isError && !search.data;

  return (
    <div ref={root} className={cn("relative", className)}>
      <div
        {...hint}
        className={cn(
          "flex items-center rounded-control border bg-card hover:bg-subtle focus-within:border-accent focus-within:shadow-focus",
          compact ? "h-9 gap-2 border-field px-3" : "h-11 gap-2.5 border-strong px-3.5",
        )}
      >
        <Icon icon={Search01Icon} size="sm" className="shrink-0 text-tertiary" />
        <input
          value={text}
          role="combobox"
          aria-label={placeholder}
          aria-expanded={open && rows.length > 0}
          aria-controls={listId}
          aria-activedescendant={active >= 0 && rows[active] ? `${listId}-${rows[active].key}` : undefined}
          placeholder={placeholder}
          onFocus={() => setOpen(true)}
          onChange={(event) => {
            setText(event.target.value);
            setActive(-1);
            setOpen(true);
          }}
          onKeyDown={onKeyDown}
          inputMode="search"
          className="min-w-0 flex-1 bg-transparent text-body text-primary outline-none placeholder:text-tertiary"
        />
      </div>
      {open && term.length >= 2 && (
        <ul
          id={listId}
          role="listbox"
          className="absolute top-full right-0 left-0 z-30 mt-2 flex max-h-[360px] flex-col gap-1 overflow-y-auto rounded-popover border border-divider bg-overlay p-2 shadow-popover"
        >
          {failed && (
            <li>
              <ListError onRetry={() => void search.refetch()} />
            </li>
          )}
          {!found && !failed && !search.isFetching && <li className="px-2 py-1 text-label text-tertiary">{t("search.noResults", { text: term })}</li>}
          {groups.map((group) => {
            const inGroup = rows.filter((r) => r.group === group.id);
            if (inGroup.length === 0) return null;
            return (
              <li key={group.id} className="flex flex-col">
                <p className="px-2 pt-1 pb-0.5 text-hint font-semibold text-tertiary">{group.label}</p>
                <ul className="flex flex-col">
                  {inGroup.map((row) => {
                    const index = rows.indexOf(row);
                    return (
                      <li
                        key={row.key}
                        id={`${listId}-${row.key}`}
                        role="option"
                        aria-selected={index === active}
                        onMouseEnter={() => setActive(index)}
                        onMouseDown={(event) => {
                          event.preventDefault();
                          runRow(row);
                        }}
                        className={cn("flex cursor-pointer items-center gap-2.5 rounded-control px-2 py-1.5 text-body", index === active ? "bg-subtle" : "hover:bg-subtle")}
                      >
                        <Icon icon={row.group === "pages" ? File01Icon : Megaphone01Icon} size="sm" className="text-tertiary" />
                        <span className="truncate text-primary">{row.label}</span>
                        {row.detail && <span className="truncate text-hint text-tertiary">{row.detail}</span>}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
