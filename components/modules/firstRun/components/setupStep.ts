/** Which words the progress screen shows for a step of the company's setup. */
export type SetupStepKey = "starting" | "localization" | "holidays" | "exampleData" | "finishing";

/** By the backend's `CompanySetupStep` name. */
const SETUP_STEP_CODES = new Map<string, SetupStepKey>([
  ["STARTING", "starting"],
  ["LOCALIZATION", "localization"],
  ["HOLIDAYS", "holidays"],
  ["EXAMPLE_DATA", "exampleData"],
  ["FINISHING", "finishing"],
]);

/** The catalogue key of the step; one this screen has no words for, or none at all, is the start. */
export const setupStepKey = (stepCode: string | null | undefined): SetupStepKey =>
  SETUP_STEP_CODES.get(stepCode ?? "") ?? "starting";
