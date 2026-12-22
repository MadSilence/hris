import type { LegalEntity } from "@/models/legalEntity";

export type LegalEntityDTO = LegalEntity & {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
};
