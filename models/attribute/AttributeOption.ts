export type AttributeOption = {
  id: string,
  value: string,
  /** Null: the option has no colour. */
  color: string | null,
  sortOrder: number,

  createdAt: string,
  createdBy: string,
  updatedAt: string,
  updatedBy: string,
};
