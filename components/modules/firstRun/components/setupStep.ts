/**
 * Which words the progress screen shows for the step the company's setup is on (`CompanySetupDTO.stepCode`).
 */
export type SetupStepKey = "starting" | "localization" | "holidays" | "exampleData" | "finishing";

/** The step the setup is on, by its code (`CompanySetupStep`'s name — `stepCode`). */
const SETUP_STEP_CODES: Record<string, SetupStepKey> = {
  STARTING: "starting",
  LOCALIZATION: "localization",
  HOLIDAYS: "holidays",
  EXAMPLE_DATA: "exampleData",
  FINISHING: "finishing",
};

/** The catalogue key of the step, or null when only the server's words can say it. */
export const setupStepKey = (step: string | null, stepCode: string | null | undefined): SetupStepKey | null => {
  if (stepCode && SETUP_STEP_CODES[stepCode]) return SETUP_STEP_CODES[stepCode];
  // A step this screen has no words for yet is shown in the server's words; none at all is the start.
  return step || stepCode ? null : "starting";
};
