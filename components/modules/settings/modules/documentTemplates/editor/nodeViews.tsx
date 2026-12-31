"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { useFieldLabel, useSignerWho } from "../hooks/useTemplateWords";
import { useTextFacts, type PersonValue } from "./TextContext";

const CHIP = "mx-0 inline-flex h-[22px] max-w-full items-center rounded-tag px-1.5 align-baseline text-template-chip whitespace-nowrap select-none";

const positionOf = (getPos: NodeViewProps["getPos"]): number | null => {
  const at = getPos();
  return typeof at === "number" ? at : null;
};

/** A click opens the window about the thing; the text's own cursor stays where it was. */
const useOpens = ({ getPos, editor }: NodeViewProps) => {
  const { openAt, onOpen } = useTextFacts();
  const at = positionOf(getPos);
  const opens = editor.isEditable && onOpen !== undefined;
  return {
    on: at !== null && openAt === at,
    press: opens
      ? {
          role: "button" as const,
          onClick: () => {
            const now = positionOf(getPos);
            if (now !== null) onOpen(now);
          },
        }
      : {},
  };
};

/** A field in one person's document: the value in the text, or what is wrong with it. */
const PersonValueView: React.FC<NodeViewProps & { value: PersonValue }> = ({ value, getPos }) => {
  const { openAt, onOpen } = useTextFacts();
  const at = positionOf(getPos);
  if (value.state === "FILLED") {
    return (
      <NodeViewWrapper as="span" className="font-medium">
        {value.text}
      </NodeViewWrapper>
    );
  }
  const look = cn(
    "rounded-tag bg-status-pending-bg px-1.5 font-medium text-status-pending-text",
    at !== null && openAt === at && "shadow-template-missing",
  );
  return (
    <NodeViewWrapper as="span">
      {value.state === "EMPTY" && onOpen ? (
        <button type="button" data-chip="empty" className={cn(look, "cursor-pointer text-left outline-none focus-visible:shadow-template-missing")} onClick={() => at !== null && onOpen(at)}>
          {value.text}
        </button>
      ) : (
        <span data-chip="empty" className={look}>{value.text}</span>
      )}
    </NodeViewWrapper>
  );
};

export const FieldChipView: React.FC<NodeViewProps> = (props) => {
  const { values } = useTextFacts();
  const value = values?.get(String(props.node.attrs.key ?? ""));
  return value ? <PersonValueView {...props} value={value} /> : <FieldChip {...props} />;
};

const FieldChip: React.FC<NodeViewProps> = (props) => {
  const label = useFieldLabel();
  const { fieldKeys } = useTextFacts();
  const { on, press } = useOpens(props);
  const key = String(props.node.attrs.key ?? "");
  const gone = fieldKeys !== null && !fieldKeys.has(key);
  return (
    <NodeViewWrapper
      as="span"
      data-chip="field"
      data-gone={gone || undefined}
      {...(gone ? press : {})}
      className={cn(
        CHIP,
        gone ? "cursor-pointer border border-status-declined-fill bg-status-declined-bg text-status-declined-text" : "bg-accent-subtle text-accent-text",
        (props.selected || on) && !gone && "shadow-focus",
        on && gone && "shadow-invalid",
      )}
    >
      {label(key)}
    </NodeViewWrapper>
  );
};

export const FillInView: React.FC<NodeViewProps> = (props) => {
  const t = useTranslations("documentTemplates.fillIn");
  const { on, press } = useOpens(props);
  return (
    <NodeViewWrapper
      as="span"
      data-chip="fill-in"
      {...press}
      className={cn(
        CHIP,
        "gap-[5px] border bg-card text-accent-text",
        press.onClick && "cursor-pointer",
        on ? "border-accent shadow-focus" : "border-dashed border-accent-ring",
      )}
    >
      <Icon icon={PencilEdit02Icon} size="sm" className="size-[13px]" />
      {String(props.node.attrs.name ?? "").trim() || t("unnamed")}
    </NodeViewWrapper>
  );
};

export const BlankView: React.FC<NodeViewProps> = ({ node, editor }) => {
  const { blank, onBlank } = useTextFacts();
  const id = String(node.attrs.id ?? "");
  return (
    <NodeViewWrapper
      as="span"
      data-chip="blank"
      {...(editor.isEditable && onBlank ? { onClick: () => onBlank(id) } : {})}
      className={cn("rounded-tag bg-accent-subtle px-1 py-px tracking-[-0.02em] text-accent-text select-none", onBlank && "cursor-pointer", blank === id && "shadow-template-picked")}
    >
      {String(node.attrs.text ?? "")}
    </NodeViewWrapper>
  );
};

export const ToWriteView: React.FC<NodeViewProps> = (props) => {
  const { on, press } = useOpens(props);
  return (
    <NodeViewWrapper
      as="span"
      data-chip="to-write"
      {...press}
      className={cn(CHIP, "bg-status-pending-bg text-status-pending-text", press.onClick && "cursor-pointer", on && "shadow-template-missing")}
    >
      {String(props.node.attrs.hint ?? "")}
    </NodeViewWrapper>
  );
};

export const SignatureView: React.FC<NodeViewProps> = (props) => {
  const t = useTranslations("documentTemplates.signature");
  const who = useSignerWho();
  const { signers, names } = useTextFacts();
  const { on, press } = useOpens(props);
  const signer = signers.find((s) => s.key === props.node.attrs.signer);
  const person = !signer || (signer.kind === "USER" && !signer.userId) ? t("notChosen") : who(signer, names);
  return (
    <NodeViewWrapper
      data-signature=""
      {...press}
      className={cn(
        "flex h-[101px] w-full flex-col justify-end rounded-tint px-4 pb-3 select-none",
        press.onClick && "cursor-pointer",
        on ? "bg-card shadow-template-picked" : "bg-canvas",
      )}
    >
      <span className="h-px w-full shrink-0 bg-strong" />
      <span className="mt-2.5 truncate text-label font-semibold text-primary">{signer?.label || person}</span>
      <span className="truncate text-hint text-tertiary">{person}</span>
    </NodeViewWrapper>
  );
};

export const PageBreakView: React.FC<NodeViewProps> = ({ selected }) => {
  const t = useTranslations("documentTemplates.text");
  return (
    <NodeViewWrapper className={cn("flex items-center gap-3 py-1 text-hint text-tertiary select-none", selected && "rounded-tag shadow-focus")}>
      <span className="h-px flex-1 border-t border-dashed border-strong" />
      {t("newPage")}
      <span className="h-px flex-1 border-t border-dashed border-strong" />
    </NodeViewWrapper>
  );
};
