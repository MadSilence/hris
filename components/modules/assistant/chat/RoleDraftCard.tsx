"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { roleDraftHref } from "@/components/modules/settings/modules/roles/page/roleDraftHandoff";
import type { AnswerBlock } from "@/models/assistant";
import { DismissedDraft, DraftCard } from "./DraftCard";

type RoleBlock = Extract<AnswerBlock, { kind: "roleDraft" }>;

/** How many boxes the card says; the rest are on the page it opens. */
const SAID = 8;

/** A role drafted in the chat: nothing is stored until the person saves it on the new role's page. */
export const RoleDraftCard: React.FC<{
  block: RoleBlock;
  onChange: (block: AnswerBlock) => void;
  onNavigate?: () => void;
}> = ({ block, onChange, onNavigate }) => {
  const t = useTranslations("assistant.roleCard");
  const tRoles = useTranslations("roles");
  const router = useRouter();
  const { draft } = block;

  if (block.state === "dismissed") return <DismissedDraft name={draft.name} />;

  const more = draft.gives.length - SAID;
  return (
    <DraftCard
      slot="role-draft-card"
      title={draft.name}
      kind={draft.copyOf ? t("copyOf", { role: draft.copyOf.name }) : t("kind")}
      onDismiss={() => onChange({ ...block, state: "dismissed" })}
      onOpen={() => {
        const href = roleDraftHref(draft);
        onNavigate?.();
        router.push(href);
      }}
    >
      {draft.gives.length > 0 && (
        <dl className="flex flex-col rounded-tint border border-divider px-4 py-1">
          {draft.gives.slice(0, SAID).map(({ thing, whose, level }) => (
            <div key={`${thing}:${whose}`} className="flex items-baseline gap-3 border-t border-mist py-2.5 first:border-t-0">
              <dt className="w-32 shrink-0 text-hint text-tertiary">{tRoles(`rows.${thing}.label`)}</dt>
              <dd className="min-w-0 flex-1 text-body text-primary">
                {tRoles("compare.cell", { whose: tRoles(`columns.${whose}`), level: tRoles(`levels.${level}`) })}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-hint text-tertiary">{more > 0 ? t("more", { count: more }) : draft.gives.length > 0 ? t("hint") : t("nothing")}</p>
    </DraftCard>
  );
};
