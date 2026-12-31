/** The Name column: both names in one, so there is no Last name column beside it. */
export const NAME_COLUMN = "sys:first_name";

/** What a column is called: the Name one is not called by its field, which is the first name alone. */
export const columnLabelOf = (id: string, fieldLabel: string, nameLabel: string): string =>
  id === NAME_COLUMN ? nameLabel : fieldLabel;
