import type { ProfileForm } from "@/models/forms";

export type ProfileChip = "ALL" | "WAITING" | "ANSWERED";

export const profileChipCounts = (forms: ProfileForm[]): Record<ProfileChip, number> => {
  const answered = forms.filter((f) => f.answered).length;
  return { ALL: forms.length, WAITING: forms.length - answered, ANSWERED: answered };
};

/** The cards under a chip, in the server's order: newest first. */
export const profileFormsFor = (forms: ProfileForm[], chip: ProfileChip): ProfileForm[] =>
  chip === "ALL" ? forms : forms.filter((f) => f.answered === (chip === "ANSWERED"));
