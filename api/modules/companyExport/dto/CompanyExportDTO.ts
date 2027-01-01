import type { FilterDTO, PersonRefDTO } from "@/models/user/fields";

/** In the order the window offers them. */
export const COMPANY_EXPORT_SECTIONS = [
  "PEOPLE",
  "STRUCTURE",
  "JOBS",
  "PLACES",
  "TIME_OFF_POLICIES",
  "LEAVE",
  "TIMESHEETS",
  "ROLES",
] as const;
export type CompanyExportSection = (typeof COMPANY_EXPORT_SECTIONS)[number];

export const COMPANY_EXPORT_PERIODS = ["THIS_YEAR", "LAST_YEAR", "LAST_12_MONTHS"] as const;
export type CompanyExportPeriod = (typeof COMPANY_EXPORT_PERIODS)[number];

export type CompanyExportFormat = "xlsx" | "csv";

export type CompanyExportDTO = {
  id: string;
  sections: CompanyExportSection[];
  /** Every part the company had when the file was made. */
  everything: boolean;
  /** Null when it names a field the reader may not see; `filtered` still says there is one. */
  filters: FilterDTO[] | null;
  filtered: boolean;
  period: CompanyExportPeriod;
  format: string;
  status: "RUNNING" | "READY" | "FAILED" | "EXPIRED";
  /** Null for somebody no longer in the company. */
  madeBy: PersonRefDTO | null;
  requestedAt: string;
  expiresAt: string | null;
  /** Only the maker downloads the file or asks for it again. */
  mine: boolean;
};

export type CompanyExportsDTO = {
  /** What the reader may export. */
  sections: CompanyExportSection[];
  exports: CompanyExportDTO[];
};

export type CompanyExportCreateRequest = {
  sections: CompanyExportSection[];
  filters: FilterDTO[];
  period: CompanyExportPeriod;
  format: CompanyExportFormat;
};
