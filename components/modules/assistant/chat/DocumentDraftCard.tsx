"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { File02Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { parseDoc, type DocNode } from "@/components/modules/hub/document";
import { createDraftedTemplateAction } from "@/components/modules/settings/modules/documentTemplates/actions";
import { useDocumentTemplate, useFieldLabel, useInvalidateTemplates } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { templateHref } from "@/components/modules/settings/modules/documentTemplates/shared";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { messageForError } from "@/lib/errors/errorMessages";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { AnswerBlock } from "../model/types";
import { DraftCard } from "./DraftCard";

type DocumentBlock = Extract<AnswerBlock, { kind: "documentDraft" }>;
type Section = { title: string; fields: string[]; toWrite: number };

const textOf = (node: DocNode): string => (node.text ?? "") + (node.content ?? []).map(textOf).join("");

/** The headings of the text, with the fields and the words to write under each; and the same over the whole of it. */
export const outlineOf = (body: string) => {
  const sections: Section[] = [];
  const all = { fields: new Set<string>(), signatures: 0, toWrite: 0 };
  const visit = (node: DocNode) => {
    const section = sections.at(-1);
    if (node.type === "heading" && Number(node.attrs?.level ?? 1) > 1) {
      const title = textOf(node).replace(/^\d+[.)]\s*/, "").trim();
      if (title) sections.push({ title, fields: [], toWrite: 0 });
    } else if (node.type === "field") {
      const key = String(node.attrs?.key ?? "");
      all.fields.add(key);
      if (section && !section.fields.includes(key)) section.fields.push(key);
    } else if (node.type === "signature") all.signatures++;
    else if (node.type === "toWrite") {
      all.toWrite++;
      if (section) section.toWrite++;
    }
    node.content?.forEach(visit);
  };
  visit(parseDoc(body));
  return { sections, fields: all.fields.size, signatures: all.signatures, toWrite: all.toWrite };
};

/** A document template drafted in the chat. Nothing is created until Open in editor, and only a person publishes it. */
export const DocumentDraftCard: React.FC<{
  block: DocumentBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.documentCard");
  const router = useRouter();
  const label = useFieldLabel();
  const invalidate = useInvalidateTemplates();
  const [busy, setBusy] = React.useState(false);
  const { draft } = block;
  const opened = block.state === "opened" && block.templateId ? block.templateId : null;
  const published = Boolean(useDocumentTemplate(opened).data?.published);
  const outline = React.useMemo(() => outlineOf(draft.body), [draft.body]);

  if (block.state === "dismissed") return <p className="text-hint text-tertiary">{t("dismissed", { name: draft.name })}</p>;

  const go = (id: string) => {
    onNavigate?.();
    router.push(templateHref(id));
  };
  const open = async () => {
    setBusy(true);
    try {
      const result = await createDraftedTemplateAction({ name: draft.name, categoryId: draft.category?.id ?? null, body: draft.body, signers: draft.signers });
      if (result.status !== ActionStatus.SUCCESS || !result.data) {
        return onChange({ ...block, state: "failed", failure: result.errorMessage ?? messageForError(result) });
      }
      const { id, name } = result.data;
      void invalidate();
      onChange({ ...block, state: "opened", templateId: id, failure: undefined, draft: { ...draft, name } });
      go(id);
    } catch (error) {
      onChange({ ...block, state: "failed", failure: messageForError(error) });
    } finally {
      setBusy(false);
    }
  };
  const dismiss = () => {
    onChange({ ...block, state: "dismissed" });
    showUndoToast({ message: t("dismissedToast"), onUndo: () => onChange(block) });
  };

  // Nothing is published with words still to write, so a published one has none left.
  const blanks = (count: number) => (published ? 0 : count);
  return (
    <DraftCard
      slot="document-draft-card"
      title={draft.name}
      tile={
        <span className="flex size-9 shrink-0 items-center justify-center rounded-popover border border-divider bg-card text-accent">
          <Icon icon={File02Icon} size="md" />
        </span>
      }
      kind={draft.category && <Badge className="shrink-0 rounded-pill bg-subtle text-secondary">{draft.category.name}</Badge>}
      drafted={t("drafted")}
      opening={busy}
      failure={block.state === "failed" ? block.failure : undefined}
      onDismiss={dismiss}
      onOpen={() => void open()}
      opened={!opened ? null : {
        status: published ? <StatusBadge status="approved" label={t("published")} /> : <StatusBadge status="draft" label={t("draft")} />,
        onOpen: () => go(opened),
      }}
    >
      {outline.sections.length > 0 && (
        <ol aria-label={t("sections")} className="flex flex-col gap-1.5">
          {outline.sections.map((section, i) => (
            <li key={i} className="flex min-w-0 items-baseline gap-2 text-label font-normal">
              <span className="w-4 shrink-0 text-tertiary tabular-nums">{i + 1}</span>
              <span className="min-w-0 truncate text-primary">{section.title}</span>
              <span className={blanks(section.toWrite) > 0 ? "ml-auto shrink-0 text-status-pending-text" : "ml-auto max-w-[45%] shrink-0 truncate text-tertiary"}>
                {blanks(section.toWrite) > 0 ? t("blanks", { count: section.toWrite }) : section.fields.map(label).join(", ")}
              </span>
            </li>
          ))}
        </ol>
      )}
      <p className="text-hint text-tertiary">{t("summary", { fields: outline.fields, signatures: outline.signatures, blanks: blanks(outline.toWrite) })}</p>
    </DraftCard>
  );
};
