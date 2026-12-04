"use client";

import { useMemo, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { SearchBox } from "@/components/ui/SearchBox";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { useAllowedCurrencies } from "@/components/modules/currencies/hooks";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";

/** Shown first, before the hairline (SK09b): the currencies most companies pay in. */
export const FIRST_CURRENCIES = ["EUR", "USD"] as const;

/**
 * A currency's name in the reader's language, from `Intl.DisplayNames` — the backend sends codes only. English names
 * come title-cased ("US Dollar"); the product writes sentence case (NAMING.md), so the last word is lowered
 * ("US dollar", "Swiss franc") — an adjective of a place keeps its capital.
 */
export const currencyName = (code: string, locale: string | undefined): string => {
  let name: string | undefined;
  try {
    name = new Intl.DisplayNames([locale ?? "en"], { type: "currency" }).of(code);
  } catch {
    name = undefined;
  }
  if (!name || name === code) return code;
  if (!(locale ?? "en").toLowerCase().startsWith("en")) return name;
  const words = name.split(" ");
  if (words.length < 2) return name;
  const last = words[words.length - 1];
  if (/^[A-Z][a-z]+$/.test(last)) words[words.length - 1] = last.toLowerCase();
  return words.join(" ");
};

export type CurrencyOption = { code: string; name: string };

/**
 * The menu's order (SK09b, SA8): Euro and US dollar first, then every other currency A–Z by code. Only what the
 * backend serves — RUB and the codes that are not money are never in it — so the screen holds no list of its own.
 * A search keeps the order and matches a code or a name ("le" finds lev and leu, SK25).
 */
export const orderCurrencies = (
  codes: string[],
  locale: string | undefined,
  query = "",
): { first: CurrencyOption[]; rest: CurrencyOption[] } => {
  const q = query.trim().toLowerCase();
  // The served list never holds RUB (SA8); the menu holds the product rule too, so no list can bring it back.
  const options = codes.filter((code) => code !== "RUB").map((code) => ({ code, name: currencyName(code, locale) }));
  const hit = (o: CurrencyOption) => !q || o.code.toLowerCase().includes(q) || o.name.toLowerCase().includes(q);
  const first = FIRST_CURRENCIES.map((c) => options.find((o) => o.code === c)).filter(
    (o): o is CurrencyOption => Boolean(o) && hit(o as CurrencyOption),
  );
  const rest = options
    .filter((o) => !(FIRST_CURRENCIES as readonly string[]).includes(o.code) && hit(o))
    .sort((a, b) => a.code.localeCompare(b.code));
  return { first, rest };
};

type Props = {
  value: string | null;
  onChange: (code: string) => void;
  /**
   * The field the menu opens under, 4 below it and as wide as it (SK09b) — the money field, not the code alone. It is
   * handed the code-and-chevron button to place inside itself.
   */
  renderField: (trigger: ReactNode) => ReactElement;
  /** The code with its chevron, inside the field. */
  trigger: ReactElement;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * One menu for every money field (SK09b; Change salary, Add a bonus or allowance, later the default currency): opens 4
 * under its field, search on top, Euro and US dollar first, a hairline, the rest A–Z by code; scrolls inside with the
 * fade; the current one ticked. **The Russian rouble is never offered** — the list is the backend's (SA8).
 */
export function CurrencyMenu({ value, onChange, renderField, trigger, open, onOpenChange }: Props) {
  const t = useTranslations("salary");
  const locale = useDisplayLocale();
  const { data } = useAllowedCurrencies();
  const [query, setQuery] = useState("");
  const codes = useMemo(() => (data ?? []).map((c) => c.code), [data]);
  const { first, rest } = useMemo(() => orderCurrencies(codes, locale, query), [codes, locale, query]);
  const contentRef = useRef<HTMLDivElement | null>(null);
  // The keyboard's place in the list while typing in the search: arrows move it, Enter picks it (the walk of 2026-12-02
  // found no way to pick a currency without the mouse). A new search starts again from the first match.
  const [active, setActive] = useState(0);
  const shown = useMemo(() => [...first, ...rest], [first, rest]);

  const pick = (code: string) => {
    onChange(code);
    onOpenChange(false);
  };

  const onSearchKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (shown.length === 0) return;
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + shown.length) % shown.length;
      setActive(next);
      contentRef.current?.querySelector(`[data-code="${shown[next].code}"]`)?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter") {
      // Never the window's own submit: Enter here answers the menu.
      e.preventDefault();
      const chosen = shown[Math.min(active, shown.length - 1)];
      if (chosen) pick(chosen.code);
    }
  };

  const row = (o: CurrencyOption) => {
    const on = o.code === value;
    const highlighted = shown[active]?.code === o.code;
    return (
      <button
        key={o.code}
        type="button"
        role="option"
        aria-selected={on}
        data-code={o.code}
        data-active={highlighted || undefined}
        onClick={() => pick(o.code)}
        className={cn(
          "flex h-8 w-full shrink-0 items-center gap-2.5 rounded-control px-2.5 text-left text-body outline-none",
          "hover:bg-accent-subtle focus-visible:bg-accent-subtle data-active:bg-accent-subtle",
        )}
      >
        <span className={cn("w-9 shrink-0 font-semibold", on ? "text-accent-text" : "text-primary")}>{o.code}</span>
        <span className={cn("min-w-0 flex-1 truncate", on ? "text-accent-text" : "text-secondary")}>{o.name}</span>
        {on ? <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" /> : null}
      </button>
    );
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (next) {
          setQuery("");
          setActive(0);
        }
        onOpenChange(next);
      }}
    >
      <PopoverAnchor asChild>{renderField(<PopoverTrigger asChild>{trigger}</PopoverTrigger>)}</PopoverAnchor>
      <PopoverContent
        ref={contentRef}
        align="start"
        sideOffset={4}
        className="flex w-(--radix-popper-anchor-width) min-w-65 flex-col gap-1 p-1.5"
        onOpenAutoFocus={(e) => {
          e.preventDefault();
          contentRef.current?.querySelector("input")?.focus();
        }}
      >
        <div onKeyDown={onSearchKey}>
          <SearchBox
            value={query}
            onChange={(next) => {
              setQuery(next);
              setActive(0);
            }}
            fullWidth
            aria-label={t("currency.search")}
          />
        </div>
        <ScrollFade role="listbox" aria-label={t("currency.label")} className="flex max-h-64 flex-col gap-0.5">
          {first.map(row)}
          {first.length > 0 && rest.length > 0 ? <span aria-hidden className="mx-1.5 my-1 h-px shrink-0 bg-divider" /> : null}
          {rest.map(row)}
          {first.length === 0 && rest.length === 0 ? (
            <p className="px-2.5 py-2 text-label text-tertiary">{t("currency.nothingFound", { query: query.trim() })}</p>
          ) : null}
        </ScrollFade>
      </PopoverContent>
    </Popover>
  );
}

/** The code inside a money field, with its chevron (SK04: "EUR ⌄", 14/20 tertiary, a hairline after it). */
export function CurrencyCode({ code }: { code: string | null }) {
  return (
    <span className="inline-flex items-center gap-1 border-r border-divider pr-2.5 text-body text-tertiary">
      {code}
      <Icon icon={ArrowDown01Icon} size="sm" className="size-3.5" />
    </span>
  );
}
