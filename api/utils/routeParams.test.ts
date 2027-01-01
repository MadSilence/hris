import { textOf } from "./routeParams";

it("trims a parameter and cuts it at 200 characters", () => {
  expect(textOf("  anna ")).toBe("anna");
  expect(textOf("a".repeat(300))).toHaveLength(200);
});

it("is null for a parameter that is missing or blank", () => {
  expect(textOf(null)).toBeNull();
  expect(textOf("   ")).toBeNull();
});
