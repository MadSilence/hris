export enum AttributeType {
  TEXT = "TEXT",
  LONG_TEXT = "LONG_TEXT",
  SELECT = "SELECT",
  // No STATUS type: the system `sys:status` field is a SELECT carrying the USER_STATUSES vocabulary.
  PERSON = "PERSON",
  CHECKBOX = "CHECKBOX",
  NUMBER = "NUMBER",
  MULTI_SELECT = "MULTI_SELECT",
  DATE = "DATE",
  EMAIL = "EMAIL",
  URL = "URL",
  PHONE = "PHONE",
  COUNTRY = "COUNTRY",
  LANGUAGE = "LANGUAGE",
  TIMEZONE = "TIMEZONE",
  CURRENCY = "CURRENCY",
  OBJECT = "OBJECT",
  ADDRESS = "ADDRESS",
  MONEY = "MONEY",
  /**
   * A pointer to another entity (office, department, job, person…). System fields only — see
   * ATTRIBUTE_TYPES_CREATABLE: a custom attribute cannot be a REFERENCE.
   */
  REFERENCE = "REFERENCE",
}

