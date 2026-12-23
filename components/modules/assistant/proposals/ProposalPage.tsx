"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { refusalsOf, type ProposalDTO, type ProposalEdit } from "@/api/modules/proposals/dto";
import { messageForCode } from "@/lib/errors/errorMessages";
import { ActionCard } from "../chat/answers";
import type { AnswerBlock } from "../model/types";
import { proposalBlock } from "../seam/noddoAssistant";

export type ProposalView = Pick<ProposalDTO, "id" | "origin" | "clientName" | "operation" | "preview" | "status" | "errorCode" | "createdAt"> & {
  result?: unknown;
  decision?: "APPROVE" | "REJECT";
};

type ChangeBlock = Extract<AnswerBlock, { kind: "change" }>;

/** The stored proposal as the card the panel would have drawn, in the state the server holds it in. */
const blockOf = (proposal: ProposalView, edit: ProposalEdit | null, stale: string): ChangeBlock => {
  const block = proposalBlock({
    id: proposal.id,
    tool: proposal.operation,
    summary: proposal.preview,
    ...(proposal.decision ? { decision: proposal.decision } : {}),
    ...(edit ? { edit } : {}),
  });
  switch (proposal.status) {
    case "APPLIED":
      return { ...block, state: "applied", refused: refusalsOf(proposal.result) };
    case "DISMISSED":
      return { ...block, state: "dismissed" };
    case "STALE":
      return { ...block, state: "failed", failure: stale };
    case "FAILED":
      return { ...block, state: "failed", failure: proposal.errorCode ? messageForCode(proposal.errorCode) : stale };
    default:
      return block;
  }
};

/**
 * `<company>/proposals/{id}`: where a change an outside client prepared is applied, by its person, on the same card the
 * panel draws. Java answers only the person the proposal was made for; anyone else gets not found.
 */
export const ProposalPage: React.FC<{ proposal: ProposalView; edit: ProposalEdit | null }> = ({ proposal, edit }) => {
  const t = useTranslations("assistant.proposalPage");
  const tDraft = useTranslations("assistant.draft");
  const [block, setBlock] = React.useState<ChangeBlock>(() => blockOf(proposal, edit, tDraft("stale")));
  const by =
    proposal.origin === "assistant"
      ? t("byPanel")
      : proposal.clientName
        ? t("byClient", { client: proposal.clientName })
        : t("byUnknown");
  return (
    <div className="mx-auto flex w-full max-w-140 flex-col gap-4">
      <h1 className="text-page-title text-primary">{t("title")}</h1>
      <p className="text-body text-secondary">{by}</p>
      <ActionCard
        block={block}
        createdAt={proposal.createdAt}
        onChange={(next) => setBlock(next as ChangeBlock)}
      />
    </div>
  );
};
