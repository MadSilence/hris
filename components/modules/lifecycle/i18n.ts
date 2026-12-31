import type { useTranslations } from "next-intl";
import type { ProcessType, TemplateAssigneeKind } from "@/models/lifecycle";

/** The `lifecycle` namespace's translator — what the module's pure functions are handed to say things. */
export type LifecycleT = ReturnType<typeof useTranslations<"lifecycle">>;

/**
 * An assignee kind as an offboarding says it: the leaver, and the manager who runs it — the same role the
 * product calls the onboarding manager everywhere else.
 */
export const assigneeKindText = (t: LifecycleT, kind: TemplateAssigneeKind, type?: ProcessType | null): string =>
  type === "OFFBOARDING" ? t(`assigneeKindOffboarding.${kind}`) : t(`assigneeKind.${kind}`);
