import type { Office } from "@/models/office";

export type OfficeDTO = Office & {
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
};
