import type { CompanySizeBand } from "@/api/modules/firstRun/dto";

/** Each band with the example people it presets the slider to: the backend refuses any other number. */
export const SIZE_BANDS = [
  { value: "UNDER_10", key: "under10", people: 8 },
  { value: "TEN_TO_50", key: "tenTo50", people: 25 },
  { value: "FIFTY_TO_200", key: "fiftyTo200", people: 60 },
  { value: "OVER_200", key: "over200", people: 150 },
] as const satisfies readonly { value: CompanySizeBand; key: string; people: number }[];

/** The slider's stops. */
export const PEOPLE_STOPS: readonly number[] = SIZE_BANDS.map((band) => band.people);
