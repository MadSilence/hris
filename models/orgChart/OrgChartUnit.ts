export type OrgChartUnitType = "DEPARTMENT" | "TEAM";

/** A department or team as the org chart shows it: counted over the people the reader may see. */
export interface OrgChartUnit {
  id: string;
  name: string;
  parentId: string | null;
  lead: { id: string; name: string; avatarUrl: string | null } | null;
  /** A lead the reader may not see — not the same as "No lead". */
  leadHidden: boolean;
  peopleCount: number;
  /** This unit and every unit under it, each person once. */
  totalPeople: number;
  /** Those people, when the reader may see who belongs where; empty otherwise. */
  people: string[];
}
