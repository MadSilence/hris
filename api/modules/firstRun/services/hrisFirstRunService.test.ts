/**
 * @jest-environment node
 */
import { hrisApiFirstRunClient } from "@/api/modules/firstRun/clients";
import type { CompanySetupDTO, UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { personalSignInService } from "@/api/modules/identity/services";
import { partialMock } from "@/test/types";
import { hrisFirstRunService } from "./hrisFirstRunService";

let mockToken: string | undefined;
jest.mock("next/headers", () => ({ cookies: async () => ({ get: () => (mockToken ? { value: mockToken } : undefined) }) }));
jest.mock("jose", () => ({ decodeJwt: () => ({ imp: true }) }));

/** The offer after a forgotten password stands between a login and Home, so it may never keep anybody out. */
describe("whether this login owes the offer to connect an account", () => {
  const offer = jest.spyOn(personalSignInService, "connectOffer");
  const waiting = (connectOfferWaiting: boolean) => {
    jest.spyOn(hrisApiFirstRunClient, "getCompanySetup").mockResolvedValue(partialMock<CompanySetupDTO>({ status: "COMPLETED" }));
    jest.spyOn(hrisApiFirstRunClient, "getUserSettings").mockResolvedValue(
      partialMock<UserSettingsDTO>({ welcomeCompletedAt: "2026-01-01T00:00:00Z", connectOfferWaiting }));
  };
  const owed = async () => (await hrisFirstRunService.getFirstRunState()).connectOfferNeeded;

  beforeEach(() => {
    mockToken = undefined;
    offer.mockReset().mockResolvedValue({ due: true, providers: ["GOOGLE"] });
  });

  it("only after a reset, and only while it is due", async () => {
    waiting(false);
    expect(await owed()).toBe(false);
    expect(offer).not.toHaveBeenCalled();

    waiting(true);
    expect(await owed()).toBe(true);
    offer.mockResolvedValue({ due: false, providers: [] });
    expect(await owed()).toBe(false);
  });

  it("not when nobody can say, and not to somebody acting as the person", async () => {
    waiting(true);
    offer.mockRejectedValue(new Error("down"));
    expect(await owed()).toBe(false);

    mockToken = "acting";
    offer.mockResolvedValue({ due: true, providers: ["GOOGLE"] });
    expect(await owed()).toBe(false);
  });
});
