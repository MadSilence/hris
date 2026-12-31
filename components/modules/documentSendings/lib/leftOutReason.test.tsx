import { renderHook } from "@testing-library/react";
import { useLeftOutReason } from "./leftOutReason";

const reason = (code: string, ...params: string[]) => renderHook(() => useLeftOutReason()).result.current({ code, params });

it("says which signer there was nobody for", () => {
  expect(reason("D00045", "MANAGER", "Employer", "NOBODY")).toBe("They have no manager to sign it");
  expect(reason("D00045", "USER", "Director", "NOBODY")).toBe("The person who signs it is no longer here");
  expect(reason("D00045", "MANAGER", "", "NO_EMAIL")).toBe("Their manager has no email");
});

it("names the empty fields", () => {
  expect(reason("D00037", "Start date, Tax ID", "startDate", "field:Tax ID")).toBe("Start date and Tax ID are empty");
});
