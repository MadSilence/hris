import { inSentence } from "./inSentence";

it.each([
  ["Home address", "home address"],
  ["Parental leave", "parental leave"],
  ["NDA", "NDA"],
  ["IBAN", "IBAN"],
  ["2FA phone", "2FA phone"],
  ["T-shirt size", "T-shirt size"],
  ["Contract with Marriott", "contract with Marriott"],
  ["A week before", "a week before"],
  ["passport", "passport"],
  ["", ""],
])("%s reads %s inside a sentence", (label, said) => {
  expect(inSentence(label, "en-US")).toBe(said);
});

it("keeps the capital of a German noun", () => {
  expect(inSentence("Reisepass", "de")).toBe("Reisepass");
});
