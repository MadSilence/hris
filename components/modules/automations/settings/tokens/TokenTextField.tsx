"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AlertCircleIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";
import { parseTokens, readEditable, tokensAsWords } from "./tokens";
import { slashBeforeCaret, type Slash } from "./slash";

export type TokenTextFieldProps = {
  /** The stored text: plain, with `{name}` for a field. */
  value: string;
  onChange: (value: string) => void;
  /** The fields that may be inserted: the catalogue's placeholders and the trigger event's. */
  placeholders: string[];
  /** A message (several lines) or a subject (one line, tokens inline, an ellipsis when long). */
  multiline?: boolean;
  /** What a field reads like for somebody, on the right of its row. */
  exampleOf?: (name: string) => string | undefined;
  /** Fields that cannot be used now and why, said when typing finds nothing else. */
  unavailable?: { name: string; why: string }[];
  /** Tokens that must go before the text can be sent, drawn red; the value is what the pointer shows. */
  broken?: Record<string, string | undefined>;
  /** Typing stops here; a token counts by its label. */
  maxLength?: number;
  placeholder?: string;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
};

/** The placeholders with a name in words: a person's, an event's, a holiday's and a waiting document's. */
export const KNOWN_PLACEHOLDERS = [
  "firstName",
  "lastName",
  "fullName",
  "startDate",
  "lastWorkingDay",
  "managerName",
  "companyName",
  "jobTitle",
  "office",
  "department",
  "leaveType",
  "leavePolicy",
  "leaveStart",
  "leaveEnd",
  "leaveDays",
  "processName",
  "processType",
  "holidayName",
  "holidayDate",
  "document",
] as const;
type Known = (typeof KNOWN_PLACEHOLDERS)[number];

/** A placeholder's name in words; one the catalogue does not know reads as its key. */
export const usePlaceholderLabel = () => {
  const tA = useTranslations("automations");
  return React.useCallback(
    (name: string) => ((KNOWN_PLACEHOLDERS as readonly string[]).includes(name) ? tA(`placeholder.${name as Known}`) : name),
    [tA],
  );
};

export const TOKEN_CLASS = "mx-px inline-block rounded-tag bg-accent-subtle px-1.5 align-baseline text-label text-accent-text";
const BROKEN_TOKEN = ["bg-status-declined-bg", "text-status-declined-text"];
const SOUND_TOKEN = ["bg-accent-subtle", "text-accent-text"];

const tokenElement = (name: string, label: string): HTMLSpanElement => {
  const span = document.createElement("span");
  span.setAttribute("data-token", name);
  span.setAttribute("contenteditable", "false");
  span.className = TOKEN_CLASS;
  span.textContent = label;
  return span;
};

const paint = (root: HTMLElement, value: string, label: (n: string) => string) => {
  const nodes = parseTokens(value).map((p) => (p.kind === "text" ? document.createTextNode(p.text) : tokenElement(p.name, label(p.name))));
  root.replaceChildren(...nodes);
};

/** The node just before the caret, when it is a token — what Backspace takes as a whole. */
const tokenBeforeCaret = (root: HTMLElement): HTMLElement | null => {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || !sel.isCollapsed) return null;
  const { startContainer: node, startOffset: offset } = sel.getRangeAt(0);
  let before: Node | null = null;
  if (node.nodeType === 3) {
    if (offset > 0 && (node.nodeValue ?? "").slice(0, offset).replace(/\u200B/g, "") !== "") return null;
    before = node.previousSibling;
  } else if (node === root || root.contains(node)) {
    before = node.childNodes[offset - 1] ?? null;
  }
  return before instanceof HTMLElement && before.hasAttribute("data-token") ? before : null;
};

const caretAtEnd = (root: HTMLElement): Range => {
  const range = document.createRange();
  range.selectNodeContents(root);
  range.collapse(false);
  return range;
};

const putCaret = (chip: HTMLElement, side: "before" | "after") => {
  const range = document.createRange();
  if (side === "after") range.setStartAfter(chip);
  else range.setStartBefore(chip);
  range.collapse(true);
  const sel = window.getSelection();
  sel?.removeAllRanges();
  sel?.addRange(range);
};

/** Where the list opens: at the slash; without a layout, under the field. */
const rectOf = (slash: Slash | null, field: HTMLElement | null): DOMRect => {
  if (slash && slash.node.isConnected && slash.end <= slash.node.length) {
    const range = document.createRange();
    range.setStart(slash.node, slash.start);
    range.setEnd(slash.node, slash.end);
    const rect = range.getBoundingClientRect?.();
    if (rect) return rect;
  }
  return field?.getBoundingClientRect() ?? new DOMRect();
};

/**
 * A text field with field tokens as chips; the stored value stays `{name}` text. "/" at the start or after a space
 * opens the list at the caret, and the caret stays in the text: what is typed next filters it. Built on
 * `contentEditable`: the DOM is repainted from `value` only when it changes from outside — repainting the echo of its
 * own typing moves the caret.
 */
export const TokenTextField: React.FC<TokenTextFieldProps> = ({
  value,
  onChange,
  placeholders,
  multiline = false,
  exampleOf,
  unavailable = [],
  broken,
  maxLength,
  placeholder,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-labelledby": labelledBy,
  "aria-describedby": describedBy,
  invalid,
  disabled,
  autoFocus,
}) => {
  const t = useTranslations("common");
  const label = usePlaceholderLabel();
  const ref = React.useRef<HTMLDivElement>(null);
  const emitted = React.useRef<string | null>(null);
  const [slash, setSlash] = React.useState<Slash | null>(null);
  // A slash the reader closed the list on is plain text from then on.
  const dismissed = React.useRef<{ node: Text; start: number } | null>(null);
  const [active, setActive] = React.useState(0);
  const listId = React.useId();

  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el || value === emitted.current) return;
    paint(el, value, label);
    emitted.current = value;
  }, [value, label]);

  React.useLayoutEffect(() => {
    ref.current?.querySelectorAll<HTMLElement>("[data-token]").forEach((token) => {
      const name = token.getAttribute("data-token") ?? "";
      const bad = Boolean(broken && name in broken);
      token.classList.remove(...(bad ? SOUND_TOKEN : BROKEN_TOKEN));
      token.classList.add(...(bad ? BROKEN_TOKEN : SOUND_TOKEN));
      token.title = (bad && broken?.[name]) || "";
    });
  });

  const focusFirst = React.useRef(autoFocus);
  React.useEffect(() => {
    if (focusFirst.current) ref.current?.focus();
  }, []);

  const query = (slash?.query ?? "").toLowerCase();
  const matches = (name: string) => label(name).toLowerCase().includes(query);
  const found = slash ? placeholders.filter(matches) : [];
  const blocked = slash && query && found.length === 0 ? unavailable.find((u) => matches(u.name)) : undefined;
  const open = !disabled && (found.length > 0 || Boolean(blocked));
  const at = Math.min(active, Math.max(found.length - 1, 0));

  const fits = (text: string) => maxLength === undefined || tokensAsWords(text, label).length <= maxLength;

  const emit = () => {
    const el = ref.current;
    if (!el) return;
    const read = readEditable(el);
    // An emptied field keeps one line break of the browser's own.
    const next = read === "\n" ? "" : read;
    emitted.current = next;
    if (next !== value) onChange(next);
  };

  const look = () => {
    const el = ref.current;
    const next = el ? slashBeforeCaret(el) : null;
    if (next && dismissed.current && next.node === dismissed.current.node && next.start === dismissed.current.start) {
      setSlash(null);
      return;
    }
    if (!next || !dismissed.current || next.node !== dismissed.current.node || next.start !== dismissed.current.start) dismissed.current = null;
    if (next?.query !== slash?.query) setActive(0);
    setSlash(next);
  };

  const close = () => {
    if (slash) dismissed.current = { node: slash.node, start: slash.start };
    setSlash(null);
  };

  const insert = (name: string) => {
    const el = ref.current;
    if (!el || !slash || !slash.node.isConnected) return;
    const range = document.createRange();
    range.setStart(slash.node, slash.start);
    range.setEnd(slash.node, Math.min(slash.end, slash.node.length));
    const before = readEditable(el);
    const typed = range.toString();
    if (!fits(`${before.replace(typed, "")}{${name}}`)) {
      close();
      return;
    }
    range.deleteContents();
    const chip = tokenElement(name, label(name));
    range.insertNode(chip);
    putCaret(chip, "after");
    setSlash(null);
    emit();
    el.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && found.length > 0) {
        e.preventDefault();
        setActive((at + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
        return;
      }
      if ((e.key === "Enter" || e.key === "Tab") && found.length > 0) {
        e.preventDefault();
        insert(found[at]);
        return;
      }
    }
    if (e.key === "Backspace") {
      const token = tokenBeforeCaret(el);
      if (token) {
        e.preventDefault();
        putCaret(token, "before");
        token.remove();
        emit();
      }
      return;
    }
    if (e.key === "Enter" && !multiline) e.preventDefault();
  };

  const onInput = () => {
    const el = ref.current;
    if (!el) return;
    const next = readEditable(el);
    // A text already over the limit may still be shortened.
    if (!fits(next) && tokensAsWords(next, label).length >= tokensAsWords(value, label).length) {
      // The last text that fits comes back; what came before the caret stays before it.
      paint(el, value, label);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(caretAtEnd(el));
      return;
    }
    emit();
    look();
  };

  const onBeforeInput = (e: React.FormEvent<HTMLDivElement>) => {
    const el = ref.current;
    const data = (e.nativeEvent as InputEvent).data;
    if (!el || maxLength === undefined || !data) return;
    const selected = window.getSelection()?.toString() ?? "";
    if (tokensAsWords(readEditable(el), label).length - selected.length + data.length > maxLength) e.preventDefault();
  };

  const onPaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    // Only text comes in — a pasted page's markup would become part of the message.
    e.preventDefault();
    const raw = e.clipboardData.getData("text/plain");
    const el = ref.current;
    const sel = window.getSelection();
    if (!el || !sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const room = maxLength === undefined ? Infinity : Math.max(0, maxLength - tokensAsWords(readEditable(el), label).length);
    const text = (multiline ? raw : raw.replace(/\s*\n\s*/g, " ")).slice(0, room);
    const node = document.createTextNode(text);
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
    emit();
  };

  const anchor = React.useRef({ getBoundingClientRect: () => new DOMRect() });
  anchor.current.getBoundingClientRect = () => rectOf(slash, ref.current);

  const field = (
    <div
      ref={ref}
      id={id}
      role="textbox"
      aria-multiline={multiline}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={invalid || undefined}
      aria-disabled={disabled || undefined}
      aria-placeholder={placeholder}
      aria-controls={open ? listId : undefined}
      aria-activedescendant={open && found.length > 0 ? `${listId}-${at}` : undefined}
      contentEditable={!disabled}
      suppressContentEditableWarning
      tabIndex={disabled ? -1 : 0}
      onKeyDown={onKeyDown}
      onBeforeInput={onBeforeInput}
      onInput={onInput}
      onBlur={() => setSlash(null)}
      onPaste={onPaste}
      className={cn(
        "w-full rounded-control border border-strong bg-card px-3 text-body text-primary outline-none",
        "transition-[border-color,box-shadow] hover:bg-subtle focus:border-accent focus:shadow-focus",
        "aria-invalid:border-danger",
        multiline ? "min-h-[88px] whitespace-pre-wrap break-words py-2.5 leading-[22px]" : "flex h-9 items-center overflow-hidden whitespace-nowrap text-ellipsis",
        disabled && "cursor-not-allowed bg-subtle text-disabled",
        className,
      )}
    />
  );

  return (
    <div className="relative min-w-0">
      {field}
      {placeholder && value === "" && (
        <span
          aria-hidden
          className={cn("pointer-events-none absolute left-[13px] right-3 truncate text-body text-tertiary", multiline ? "top-[11px] leading-[22px]" : "top-2")}
        >
          {placeholder}
        </span>
      )}
      <Popover open={open} onOpenChange={(next) => !next && close()}>
        <PopoverAnchor virtualRef={anchor} />
        <PopoverContent
          align="start"
          className="max-h-[min(340px,var(--radix-popover-content-available-height))] w-[300px] overflow-y-auto p-1.5"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          onMouseDown={(e) => e.preventDefault()}
        >
          {blocked ? (
            <p role="status" className="flex items-start gap-2 px-2 py-2 text-label text-secondary">
              <Icon icon={AlertCircleIcon} size="sm" className="mt-px flex-none text-tertiary" />
              <span>{blocked.why}</span>
            </p>
          ) : (
            <div role="listbox" id={listId} aria-label={t("textFields.list")}>
              {found.map((name, i) => (
                <div
                  key={name}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === at}
                  ref={(node) => {
                    if (i === at) node?.scrollIntoView?.({ block: "nearest" });
                  }}
                  onMouseMove={() => i !== at && setActive(i)}
                  onClick={() => insert(name)}
                  className={cn(
                    "flex h-9 cursor-pointer items-center justify-between gap-3 rounded-control px-2 text-body text-primary",
                    i === at && "bg-accent-subtle text-accent-text",
                  )}
                >
                  <span className="flex-none">{label(name)}</span>
                  {exampleOf?.(name) && <span className="truncate text-label text-tertiary">{exampleOf(name)}</span>}
                </div>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>
    </div>
  );
};

/** A stored text drawn with its tokens as chips, for read mode. */
export const TokenText: React.FC<{ value: string | null | undefined; className?: string }> = ({ value, className }) => {
  const label = usePlaceholderLabel();
  return (
    <span className={cn("whitespace-pre-wrap", className)}>
      {parseTokens(value).map((p, i) =>
        p.kind === "text" ? (
          <React.Fragment key={i}>{p.text}</React.Fragment>
        ) : (
          <span key={i} className={TOKEN_CLASS}>
            {label(p.name)}
          </span>
        ),
      )}
    </span>
  );
};
