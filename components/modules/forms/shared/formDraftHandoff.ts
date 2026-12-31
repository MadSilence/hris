import { draftHandoff } from "@/lib/draftHandoff";
import type { FormWrite } from "@/models/forms";

const handoff = draftHandoff<FormWrite>(
  "noddo.forms.draft.",
  (value): value is FormWrite => typeof value === "object" && value !== null && Array.isArray((value as FormWrite).questions),
);

export const saveFormDraft = handoff.save;
export const takeFormDraft = handoff.take;
