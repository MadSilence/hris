import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import type { ObjectRecord } from "@/models/attribute/objectFields";
import { HomeAddressFields } from "./HomeAddressFields";
import { hasCountry } from "./homeAddress";

const show = (start: ObjectRecord, props: Partial<React.ComponentProps<typeof HomeAddressFields>> = {}) => {
  const onChange = jest.fn();
  const Form = () => {
    const [value, setValue] = React.useState(start);
    return <HomeAddressFields value={value} onChange={(next) => { onChange(next); setValue(next); }} {...props} />;
  };
  render(<Form />);
  return onChange;
};

const labels = () => [...document.querySelectorAll("label")].map((l) => l.textContent);

describe("HomeAddressFields", () => {
  it("asks for the country, the city with the postal code, and the street", () => {
    show({});
    expect(labels()).toEqual(["Country", "City", "Postal code", "Street and house"]);
  });

  it("keeps a second line and a region somebody already has, also while they are emptied", () => {
    const onChange = show({ line1: "Main St 1", line2: "Flat 4", region: "Harju", country: "EE" });
    expect(labels()).toEqual(["Country", "City", "Postal code", "Street and house", "Address line 2", "State / Region"]);

    fireEvent.change(screen.getByLabelText("Address line 2"), { target: { value: "" } });
    expect(screen.getByLabelText("Address line 2")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith({ line1: "Main St 1", line2: "", region: "Harju", country: "EE" });
  });

  it("writes the country as its code and leaves the other parts alone", () => {
    const onChange = show({ city: "Riga", line2: "Flat 4" });
    const country = screen.getByLabelText("Country");
    fireEvent.focus(country);
    fireEvent.click(country);
    fireEvent.change(country, { target: { value: "Latvia" } });
    fireEvent.click(screen.getByRole("option", { name: "Latvia" }));
    expect(onChange).toHaveBeenLastCalledWith({ city: "Riga", line2: "Flat 4", country: "LV" });
  });

  it("reads a country kept as a name or as a code", () => {
    show({ country: "Lithuania" });
    expect(screen.getByLabelText("Country")).toHaveValue("Lithuania");
    expect(hasCountry([{ country: "Lithuania" }])).toBe(true);
    expect(hasCountry([{ country: "LT" }])).toBe(true);
    expect(hasCountry([{ city: "Vilnius", country: "" }])).toBe(false);
    expect(hasCountry([])).toBe(false);
  });

  it("says that the holidays follow the country only where they do", () => {
    show({}, { countryGivesHolidays: true });
    expect(screen.getByText("Your public holidays follow this country.")).toBeInTheDocument();
  });

  it("says nothing about holidays elsewhere", () => {
    show({});
    expect(screen.queryByText(/public holidays/)).not.toBeInTheDocument();
  });
});
