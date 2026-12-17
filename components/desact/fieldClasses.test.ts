import { fieldClasses } from "./input";

it("greys a read-only text control only: a select's trigger is `:read-only` to the browser too", () => {
  expect(fieldClasses.split(" ")).not.toContain("read-only:bg-subtle");
  expect(fieldClasses).toContain("[&:is(input,textarea):read-only]:bg-subtle");
});
