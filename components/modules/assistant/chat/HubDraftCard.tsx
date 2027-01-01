"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { answered } from "@/lib/errors/answered";
import { createHubPageFromDraftAction } from "@/components/modules/hub/actions";
import { hubBodyOf } from "@/components/modules/hub/document/fromBlocks";
import { useInvalidateHub } from "@/components/modules/hub/hooks";
import { postDraftHref } from "@/components/modules/hub/manage/posts/postDraftHandoff";
import type { AnswerBlock } from "@/models/assistant";
import { DismissedDraft, DraftCard } from "./DraftCard";

type HubBlock = Extract<AnswerBlock, { kind: "hubDraft" }>;

/** Blocks drawn before the rest are counted. */
const SHOWN = 8;

/**
 * A hub post or handbook page drafted in the chat. A post waits in this tab for its editor and is stored when the person
 * saves it there. The page editor saves as it goes and needs a page to work on, so opening makes an unpublished one.
 */
export const HubDraftCard: React.FC<{
  block: HubBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.hubCard");
  const router = useRouter();
  const invalidate = useInvalidateHub();
  const [busy, setBusy] = React.useState(false);
  const { draft } = block;

  if (block.state === "dismissed") return <DismissedDraft name={draft.title} />;

  const go = (href: string) => {
    onNavigate?.();
    router.push(href);
  };
  const editorOf = (pageId: string) => `/hub/manage/pages/${pageId}/edit`;

  const open = async () => {
    if (draft.kind === "POST") return go(postDraftHref({ title: draft.title, blocks: draft.blocks }));
    if (block.pageId) return go(editorOf(block.pageId));
    setBusy(true);
    const result = await answered(createHubPageFromDraftAction({ sectionId: draft.sectionId, title: draft.title, body: hubBodyOf(draft.blocks) }));
    setBusy(false);
    if (result.status !== ActionStatus.SUCCESS || !result.data) {
      onChange({ ...block, failure: result.errorMessage ?? undefined });
      return;
    }
    void invalidate();
    // Kept with the card, so opening it again goes to the same page rather than making another.
    onChange({ ...block, pageId: result.data.id, failure: undefined });
    go(editorOf(result.data.id));
  };

  const shown = draft.blocks.slice(0, SHOWN);
  return (
    <DraftCard
      slot="hub-draft-card"
      title={draft.title}
      kind={t(`kind.${draft.kind}`)}
      opening={busy}
      failure={block.failure}
      onDismiss={() => onChange({ ...block, state: "dismissed" })}
      onOpen={() => void open()}
    >
      <div className="flex flex-col gap-2 rounded-tint border border-divider px-4 py-3 text-body text-primary">
        {shown.map(({ type, items }, i) =>
          type === "HEADING" ? (
            <p key={i} className="font-semibold">{items[0]}</p>
          ) : type === "PARAGRAPH" ? (
            <p key={i}>{items[0]}</p>
          ) : (
            React.createElement(
              type === "BULLETS" ? "ul" : "ol",
              { key: i, className: type === "BULLETS" ? "list-disc pl-5" : "list-decimal pl-5" },
              items.map((item, n) => <li key={n}>{item}</li>),
            )
          ),
        )}
        {draft.blocks.length > SHOWN && <p className="text-hint text-tertiary">{t("more", { count: draft.blocks.length - SHOWN })}</p>}
      </div>
      <p className="text-hint text-tertiary">
        {draft.kind === "POST" ? t("postHint") : t("pageHint", { section: draft.sectionName })}
      </p>
    </DraftCard>
  );
};
