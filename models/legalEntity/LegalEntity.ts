import type { Place, PlacePerson } from "@/models/place";

export type LegalEntity = Place & {
  registrationNumber?: string | null;
  taxId?: string | null;
  /** `yyyy-MM-dd`. */
  registeredOn?: string | null;
  defaultSignerUserId?: string | null;
  defaultSigner?: PlacePerson | null;
  defaultTemplateId?: string | null;
  defaultTemplateName?: string | null;
};
