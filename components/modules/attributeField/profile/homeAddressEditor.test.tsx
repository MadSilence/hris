import { render, screen } from "@testing-library/react";
import { AttributeType, type Attribute } from "@/models/attribute";
import { partialMock } from "@/test/types";
import { AttributeFieldView } from "./AttributeFieldView";
import { AttributeFieldInput } from "./AttributeFieldInput";

jest.mock("@/components/modules/currencies/hooks", () => ({ useAllowedCurrencies: () => ({ data: [] }) }));

const address = (systemKey: Attribute["systemKey"]) =>
  partialMock<Attribute>({ id: "a", name: "Address", type: AttributeType.ADDRESS, systemKey });

describe("an address on the profile", () => {
  it("is edited in the short form when it is the home address", () => {
    render(<AttributeFieldInput attribute={address("HOME_ADDRESS")} rawValue={[{ line1: "Main St 1", country: "LT" }]} onChange={jest.fn()} />);
    expect(screen.getByLabelText("Street and house")).toHaveValue("Main St 1");
    expect(screen.getByLabelText("Country")).toHaveValue("Lithuania");
    expect(screen.queryByLabelText("Address line 2")).not.toBeInTheDocument();
  });

  it("keeps all six parts when it is the company's own field", () => {
    render(<AttributeFieldInput attribute={address(null)} rawValue={[]} onChange={jest.fn()} />);
    expect(screen.getByLabelText("Address line 2")).toBeInTheDocument();
    expect(screen.queryByLabelText("Street and house")).not.toBeInTheDocument();
  });

  it("reads the country by its name, kept as a code or as a name", () => {
    const { unmount } = render(<AttributeFieldView attribute={address("HOME_ADDRESS")} rawValue={[{ country: "LT" }]} />);
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    unmount();
    render(<AttributeFieldView attribute={address(null)} rawValue={[{ country: "Latvia" }]} />);
    expect(screen.getByText("Latvia")).toBeInTheDocument();
  });
});
