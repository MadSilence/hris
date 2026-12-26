"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, ArrowRight01Icon, ArrowUp01Icon, Building03Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { HighlightedLabel } from "@/components/ui/Combobox";
import { cn } from "@/lib/cn";
import type { DepartmentTreeNode } from "@/models/departments";
import { treeRows, wayTo } from "./departmentTree";

type Props = {
  id?: string;
  /** What may be picked. The caller leaves out the department being edited and what is inside it. */
  tree: DepartmentTreeNode[];
  value: string | null;
  onChange: (id: string | null) => void;
  disabled?: boolean;
  invalid?: boolean;
};

/** The parent of a department, picked from the tree. The field is its own search. */
export const DepartmentPicker: React.FC<Props> = ({ id, tree, value, onChange, disabled, invalid }) => {
  const t = useTranslations("structure.departments.picker");
  const tCommon = useTranslations("common");
  const listId = React.useId();
  const field = React.useRef<HTMLDivElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [unfolded, setUnfolded] = React.useState<ReadonlySet<string>>(new Set());
  const [active, setActive] = React.useState<string | null>(null);

  const way = value ? wayTo(tree, value) : [];
  const rows = treeRows(tree, unfolded, query);
  // null is "None": listed first, and only while nothing is typed.
  const choices: (string | null)[] = [...(query.trim() ? [] : [null]), ...rows.map((row) => row.node.id)];
  const optionId = (one: string | null) => `${listId}-${one ?? "none"}`;

  const show = () => {
    if (disabled || open) return;
    setUnfolded(new Set(way.slice(0, -1).map((one) => one.id)));
    setActive(value);
    setQuery("");
    setOpen(true);
  };
  const pick = (one: string | null) => {
    onChange(one);
    setOpen(false);
  };
  const toggle = (one: string) =>
    setUnfolded((before) => {
      const next = new Set(before);
      if (!next.delete(one)) next.add(one);
      return next;
    });
  const goTo = (one: string | null) => {
    setActive(one);
    document.getElementById(optionId(one))?.scrollIntoView({ block: "nearest" });
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (event.key === "ArrowDown" || event.key === "Enter") {
        event.preventDefault();
        show();
      }
      return;
    }
    const at = choices.indexOf(active);
    const row = rows.find((one) => one.node.id === active);
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = event.key === "ArrowDown" ? Math.min(at + 1, choices.length - 1) : Math.max(at - 1, 0);
      if (choices.length > 0) goTo(choices[next]);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (at >= 0) pick(active);
    } else if (event.key === "Escape") {
      // The dialog around the field stays open.
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (!query && row && row.inside > 0 && event.key === (row.open ? "ArrowLeft" : "ArrowRight")) {
      event.preventDefault();
      toggle(row.node.id);
    }
  };

  const option = "flex h-9 w-full cursor-pointer items-center gap-2 rounded-control pr-3 text-body";

  return (
    <Popover open={open} onOpenChange={(next) => (next ? show() : setOpen(false))}>
      <PopoverAnchor asChild>
        <div
          ref={field}
          onMouseDown={(event) => {
            if (event.target !== input.current) event.preventDefault();
            input.current?.focus();
            if (open && event.target !== input.current) setOpen(false);
            else show();
          }}
          className={cn(
            "relative flex h-9 w-full items-center gap-2 rounded-control border bg-card px-3 text-body",
            open ? "border-accent shadow-focus" : invalid ? "border-danger" : "border-strong focus-within:shadow-focus",
            disabled && "opacity-50",
          )}
        >
          {!open && way.length > 0 && (
            <span aria-hidden className="pointer-events-none absolute inset-y-0 left-3 right-9 flex items-center gap-1.5">
              {way.length > 1 && (
                <span className="min-w-0 truncate text-tertiary">{way.slice(0, -1).map((one) => `${one.name} › `)}</span>
              )}
              <span className="max-w-full shrink-0 truncate text-primary">{way.at(-1)?.name}</span>
            </span>
          )}
          <input
            ref={input}
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && choices.includes(active) ? optionId(active) : undefined}
            aria-invalid={invalid || undefined}
            autoComplete="off"
            disabled={disabled}
            value={open ? query : (way.at(-1)?.name ?? "")}
            placeholder={open ? t("find") : t("none")}
            onChange={(event) => {
              // Closed, the field holds the picked name; what is typed after it starts a search of its own.
              const name = open ? "" : (way.at(-1)?.name ?? "");
              const typed = name && event.target.value.startsWith(name) ? event.target.value.slice(name.length) : event.target.value;
              if (!open) show();
              setQuery(typed);
              setActive(treeRows(tree, unfolded, typed).find((row) =>
                row.node.name.toLowerCase().includes(typed.trim().toLowerCase()))?.node.id ?? null);
            }}
            onKeyDown={onKeyDown}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-primary outline-none placeholder:text-tertiary",
              !open && way.length > 0 && "text-transparent",
            )}
          />
          <Icon icon={open ? ArrowUp01Icon : ArrowDown01Icon} size="sm" className="shrink-0 text-primary" />
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        className="w-(--radix-popover-trigger-width) p-0"
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (event.target instanceof Node && field.current?.contains(event.target)) event.preventDefault();
        }}
      >
        <div
          id={listId}
          role="listbox"
          aria-label={t("find")}
          onMouseDown={(event) => event.preventDefault()}
          className="max-h-[300px] overflow-y-auto p-1.5"
        >
          {choices[0] === null && (
            <div
              id={optionId(null)}
              role="option"
              aria-selected={value === null}
              onClick={() => pick(null)}
              className={cn(option, "border-b border-divider pl-8 text-secondary hover:bg-subtle", active === null && "bg-subtle")}
            >
              <span className="flex-1 truncate">{t("none")}</span>
              {value === null && <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent-text" />}
            </div>
          )}
          {rows.map(({ node, depth, inside, open: unfoldedRow }) => {
            const picked = node.id === value;
            return (
              <div
                key={node.id}
                id={optionId(node.id)}
                role="option"
                aria-selected={picked}
                onClick={() => pick(node.id)}
                style={{ paddingLeft: 10 + depth * 20 }}
                className={cn(
                  option,
                  picked ? "bg-accent-subtle text-accent-text" : "hover:bg-subtle",
                  !picked && active === node.id && "bg-subtle",
                )}
              >
                {inside > 0 ? (
                  <span
                    aria-hidden
                    onClick={(event) => {
                      event.stopPropagation();
                      if (!query.trim()) toggle(node.id);
                    }}
                    className="flex size-4 shrink-0 items-center justify-center text-secondary"
                  >
                    <Icon icon={unfoldedRow ? ArrowDown01Icon : ArrowRight01Icon} size="sm" />
                  </span>
                ) : (
                  <span aria-hidden className="w-4 shrink-0" />
                )}
                {depth === 0 && <Icon icon={Building03Icon} size="sm" className="shrink-0 text-accent-text" />}
                <span className={cn("min-w-0 flex-1 truncate", (depth === 0 || inside > 0) && "font-medium")}>
                  <HighlightedLabel text={node.name} query={query} />
                </span>
                {picked && <Icon icon={Tick02Icon} size="sm" className="shrink-0" />}
              </div>
            );
          })}
          {choices.length === 0 && (
            <p className="px-3 py-6 text-center text-body text-tertiary">{tCommon("searchableSelect.empty")}</p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
