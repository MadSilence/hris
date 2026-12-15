import { partialMock } from "@/test/types";
import type { ProfileForm } from "@/models/forms";
import { profileChipCounts, profileFormsFor } from "./profileForms";

const form = (id: string, answered: boolean) => partialMock<ProfileForm>({ recipientId: id, answered });

describe("profile chips", () => {
  const forms = [form("a", false), form("b", true), form("c", true)];
  it("counts all, waiting and answered", () => {
    expect(profileChipCounts(forms)).toEqual({ ALL: 3, WAITING: 1, ANSWERED: 2 });
  });
  it("keeps the server's newest-first order under a chip", () => {
    expect(profileFormsFor(forms, "ANSWERED").map((f) => f.recipientId)).toEqual(["b", "c"]);
    expect(profileFormsFor(forms, "WAITING").map((f) => f.recipientId)).toEqual(["a"]);
    expect(profileFormsFor(forms, "ALL")).toBe(forms);
  });
});
