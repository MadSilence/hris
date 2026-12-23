/**
 * noddo's own sections of a person's record and the fields seeded into them, by fixed key. A company may rename either
 * or work in another language, so the profile places them by key and never by name; null marks a company's own.
 */
export const ATTRIBUTE_GROUP_KEYS = [
  "EMPLOYMENT",
  "PERSONAL",
  "EMERGENCY",
  "PAYROLL",
  "BANK_DETAILS",
  "QUALIFICATIONS",
  "PUBLIC_PROFILE",
  "ACCOUNT",
] as const;
export type AttributeGroupKey = (typeof ATTRIBUTE_GROUP_KEYS)[number];

export const ATTRIBUTE_KEYS = [
  "EMPLOYEE_ID",
  "NOTICE_PERIOD",
  "PERSONAL_EMAIL",
  "MOBILE_PHONE",
  "HOME_ADDRESS",
  "NATIONALITY",
  "WORK_PERMIT",
  "VISA_EXPIRY",
  "RIGHT_TO_WORK_DOCUMENT",
  "T_SHIRT_SIZE",
  "DIETARY_NEEDS",
  "HOBBIES",
  "EMERGENCY_CONTACTS",
  "TAX_ID",
  "ACCOUNT_HOLDER",
  "BANK_NAME",
  "IBAN",
  "SWIFT_BIC",
  "EDUCATION",
  "CERTIFICATES",
  "TRAINING",
  "YEARS_OF_EXPERIENCE",
  "ABOUT_ME",
  "BASED_IN",
  "LANGUAGES",
  "LINKEDIN",
  "LINKS",
  "SKILLS",
] as const;
export type AttributeKey = (typeof ATTRIBUTE_KEYS)[number];
