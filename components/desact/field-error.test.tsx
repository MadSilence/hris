import * as React from "react";
import { render, screen } from "@testing-library/react";
import { FieldError, FieldErrorProvider } from "./field-error";
import { Input } from "./input";
import { Tabs, TabsList, TabsTrigger } from "./tabs";
import { DatePicker } from "@/components/ui/DatePicker";
import { SearchableSelect } from "@/components/ui/SearchableSelect";

const Row: React.FC<{ error?: string; children: React.ReactNode }> = ({ error, children }) => (
  <FieldErrorProvider shown={Boolean(error)}>
    {children}
    <FieldError>{error}</FieldError>
  </FieldErrorProvider>
);

describe("a field's error", () => {
  it.each([
    ["an input", <Input key="a" aria-label="Field" />],
    ["a date", <DatePicker key="b" ariaLabel="Field" value="" onChange={() => undefined} />],
    ["a list", <SearchableSelect key="c" aria-label="Field" options={[]} value={null} onChange={() => undefined} />],
  ])("is read with %s in its row, and only while it is there", (_name, field) => {
    const { rerender } = render(<Row error="Add nationality">{field}</Row>);
    expect(screen.getByLabelText("Field")).toHaveAccessibleDescription("Add nationality");
    rerender(<Row>{field}</Row>);
    expect(screen.getByLabelText("Field")).not.toHaveAttribute("aria-describedby");
  });

  it("joins what the field is already described by", () => {
    render(
      <Row error="Too long">
        <Input aria-label="Field" aria-describedby="hint" />
        <p id="hint">In English</p>
      </Row>,
    );
    expect(screen.getByLabelText("Field")).toHaveAccessibleDescription("In English Too long");
  });
});

describe("tabs that are links", () => {
  it("point at no panel, since there is none", () => {
    render(
      <Tabs value="a">
        <TabsList>
          <TabsTrigger value="a" asChild><a href="/a">Overview</a></TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    expect(screen.getByRole("tab", { name: "Overview" })).not.toHaveAttribute("aria-controls");
  });
});
