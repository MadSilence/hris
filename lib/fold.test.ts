import { fold } from "./fold";

it("drops the case and the accents", () => {
  expect(fold("Zürich")).toBe("zurich");
  expect(fold("ÎLE-DE-FRANCE")).toBe("ile-de-france");
  expect(fold("Łódź")).toBe("łodz");
});
