import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { AttributeType, type Attribute, type AttributeGroup, type AttributeOption } from "@/models/attribute";
import type { ProfileFields } from "@/models/attribute/profileFields";
import { partialMock } from "@/test/types";
import ProfileFieldsContainer from "./ProfileFieldsContainer";

let mockActions = ["VIEW", "EDIT", "MANAGE"];
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({
  ...jest.requireActual("@/models/access"),
  canAccess: ({ action }: { action: string }) => mockActions.includes(action),
}));
jest.mock("@/components/hooks/useUnsavedChangesGuard", () => ({
  useUnsavedChangesGuard: () => ({ pendingHref: null, stay: jest.fn(), leave: jest.fn() }),
}));
const mockSave = jest.fn();
let mockPage: ProfileFields;
jest.mock("./hooks/useProfileFields", () => ({
  useProfileFields: () => ({ data: mockPage, isError: false }),
  useSaveProfileFields: () => ({ mutateAsync: mockSave, reset: jest.fn(), isPending: false, error: null }),
}));
jest.mock("@/components/modules/settings/modules/attributes/hooks/useDeleteImpact", () => ({
  useAttributeDeleteImpact: () => ({ data: { valueCount: 34, peopleCount: 34 }, isPending: false, isError: false }),
  useGroupDeleteImpact: () => ({ data: { attributeCount: 1, valueCount: 5, peopleCount: 5 }, isPending: false, isError: false }),
}));
jest.mock("@/components/modules/currencies/hooks", () => ({ useAllowedCurrencies: () => ({ data: [] }) }));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));

const attribute = (id: string, name: string, more: Partial<Attribute> = {}) =>
  partialMock<Attribute>({ id, name, type: AttributeType.TEXT, sortOrder: 5, isSystem: false, isUnique: false, decScale: null, block: 0, ...more });

beforeEach(() => {
  mockActions = ["VIEW", "EDIT", "MANAGE"];
  mockSave.mockReset().mockResolvedValue(undefined);
  mockPage = {
    version: 7,
    sections: [
      partialMock<AttributeGroup>({
        id: "work", name: "Employment", systemKey: "EMPLOYMENT", sortOrder: 1,
        systemFields: [
          { fieldId: "sys:email", sortOrder: 1, block: 0, hidden: false, required: true, canHide: false, canRequire: false },
          { fieldId: "sys:probation_end", sortOrder: 2, block: 0, hidden: false, required: false, canHide: true, canRequire: true },
        ],
        attributes: [],
      }),
      partialMock<AttributeGroup>({
        id: "sos", name: "Emergency contacts", systemKey: "EMERGENCY", sortOrder: 2,
        attributes: [attribute("contacts", "Emergency contacts", {
          type: AttributeType.OBJECT, isSystem: true, systemKey: "EMERGENCY_CONTACTS",
          objectFields: JSON.stringify([{ key: "phone", label: "Phone", type: "PHONE", sortOrder: 0, required: true, builtIn: true }]),
        })],
      }),
      partialMock<AttributeGroup>({ id: "gear", name: "Equipment", systemKey: null, sortOrder: 3, attributes: [attribute("laptop", "Laptop")] }),
    ],
  };
});

const section = (name: string) => screen.getByRole("region", { name });
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));
const sent = () => mockSave.mock.calls[0][0];

describe("Profile fields", () => {
  it("adds fields by name, the kind read from it, and saves the page once", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Equipment")).getByRole("button", { name: "Add a field" }));
    for (const name of ["Serial number", "Handed over on"]) {
      const input = screen.getByRole("textbox", { name: "New field" });
      fireEvent.change(input, { target: { value: name } });
      fireEvent.keyDown(input, { key: "Enter" });
    }
    expect(screen.getByText("2 changes")).toBeInTheDocument();
    save();
    await waitFor(() => expect(mockSave).toHaveBeenCalledTimes(1));
    expect(sent().version).toBe(7);
    expect(sent().sections[2].fields.map((f: { name: string; type: string }) => [f.name, f.type])).toEqual(
      [["Laptop", "TEXT"], ["Serial number", "TEXT"], ["Handed over on", "DATE"]]);
  });

  it("opens a choice for its options and says what is missing instead of saving", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Equipment")).getByRole("button", { name: "Add a field" }));
    const input = screen.getByRole("textbox", { name: "New field" });
    fireEvent.change(input, { target: { value: "Shoe size" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(screen.getByRole("textbox", { name: "Option 1" })).toBeInTheDocument();
    save();
    expect(mockSave).not.toHaveBeenCalled();
    expect(screen.getByText("Add at least one option")).toBeInTheDocument();
  });

  it("hides a built-in field, which cannot be renamed or deleted", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Probation end" }));
    expect(screen.queryByRole("textbox", { name: "Field name" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Hide" }));
    save();
    await waitFor(() => expect(sent().sections[0].fields[1]).toMatchObject({ id: "sys:probation_end", hidden: true }));
  });

  it("hides a built-in section in place and shows it again from the same button", async () => {
    mockPage.sections.push(partialMock<AttributeGroup>({
      id: "bank", name: "Bank details", systemKey: "BANK_DETAILS", sortOrder: 4, attributes: [attribute("iban", "IBAN", { isSystem: true })],
    }));
    render(<ProfileFieldsContainer />);
    const bank = within(section("Bank details"));
    fireEvent.click(bank.getByRole("button", { name: "Edit Bank details" }));
    expect(bank.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    fireEvent.click(bank.getByRole("button", { name: "Hide section" }));
    expect(bank.getByText("IBAN")).toBeInTheDocument();
    expect(bank.queryByRole("button", { name: "Add a field" })).not.toBeInTheDocument();
    fireEvent.click(bank.getByRole("button", { name: "Hidden" }));
    expect(screen.getByText("All changes are saved.")).toBeInTheDocument();
    fireEvent.click(bank.getByRole("button", { name: "Edit Bank details" }));
    fireEvent.click(bank.getByRole("button", { name: "Hide section" }));
    save();
    await waitFor(() => expect(sent().sections[3]).toMatchObject({ id: "bank", hidden: true }));
  });

  it("does not offer to hide a section with a field the product stands on", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Edit Employment" }));
    expect(screen.queryByRole("button", { name: "Hide section" })).not.toBeInTheDocument();
  });

  it("asks before a saved field goes, and sends it as deleted", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Laptop" }));
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete Laptop?" });
    expect(dialog).toHaveTextContent("34 people have it filled in.");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
    save();
    await waitFor(() => expect(sent()).toMatchObject({ deletedFields: ["laptop"], deletedSections: [] }));
  });

  it("adds a section by name, then asks for its first field", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Add section" }));
    const input = screen.getByRole("textbox", { name: "Section name" });
    fireEvent.change(input, { target: { value: "Parking" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(within(section("Parking")).getByRole("textbox", { name: "New field" })).toHaveFocus();
  });

  it("adds a section from a template, under a name nobody has", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Templates" }));
    fireEvent.click(screen.getByRole("button", { name: /^Equipment/ }));
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Add section" }));
    save();
    await waitFor(() => expect(mockSave).toHaveBeenCalled());
    const added = sent().sections[3];
    expect(added.name).toBe("Equipment 2");
    expect(added.fields[0].name).toBe("Laptop (Equipment 2)");
  });

  it("says what to pick when Add is pressed with nothing picked", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Templates" }));
    const dialog = within(screen.getByRole("dialog"));
    fireEvent.click(dialog.getByRole("button", { name: "Add section" }));
    expect(dialog.getByRole("alert")).toHaveTextContent("Pick a section first");
    fireEvent.click(dialog.getByRole("radio", { name: "Fields" }));
    expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Add fields" }));
    expect(dialog.getByRole("alert")).toHaveTextContent("Pick at least one field");
    fireEvent.click(dialog.getAllByRole("checkbox")[0]);
    expect(dialog.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("marks a field the profile already has, and does not offer it again", () => {
    render(<ProfileFieldsContainer />);
    const openFields = () => {
      fireEvent.click(screen.getByRole("button", { name: "Templates" }));
      fireEvent.click(within(screen.getByRole("dialog")).getByRole("radio", { name: "Fields" }));
      return within(screen.getByRole("dialog"));
    };
    const dialog = openFields();
    const before = dialog.getAllByRole("checkbox").length;
    expect(dialog.queryByText("Added")).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("checkbox", { name: /GitHub/ }));
    fireEvent.click(dialog.getByRole("button", { name: "Add 1 field" }));
    const again = openFields();
    expect(again.getAllByRole("checkbox")).toHaveLength(before - 1);
    expect(again.queryByRole("checkbox", { name: /GitHub/ })).not.toBeInTheDocument();
    expect(again.getByText("Added")).toBeInTheDocument();
  });

  it("sets a group of fields apart from the plain types, and keeps Document", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Equipment")).getByRole("button", { name: "Add a field" }));
    fireEvent.click(screen.getByRole("button", { name: /type: Text$/ }));
    expect(screen.getByRole("button", { name: "Document" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Group of fields" })).toHaveAccessibleDescription("Fields that repeat, like Emergency contact");
  });

  it("lists what a profile shows under a field, found by its own name and with nothing to open", () => {
    render(<ProfileFieldsContainer />);
    expect(section("Employment")).toHaveTextContent("Probation status");
    expect(screen.queryByRole("button", { name: "Open Probation status" })).not.toBeInTheDocument();
    fireEvent.change(screen.getByRole("textbox", { name: "Find a field" }), { target: { value: "probation status" } });
    expect(section("Employment")).toHaveTextContent("Probation status");
    expect(screen.queryByRole("button", { name: "Open Probation end" })).not.toBeInTheDocument();
  });

  it("does not tag the employee ID as noddo's own", () => {
    mockPage.sections[0].systemFields = [];
    mockPage.sections[0].attributes = [attribute("eid", "Employee ID", { isSystem: false, systemKey: "EMPLOYEE_ID" })];
    render(<ProfileFieldsContainer />);
    expect(section("Employment")).toHaveTextContent("Employee ID");
    expect(section("Employment")).not.toHaveTextContent("System");
  });

  it("changes what an emergency contact holds", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Emergency contacts")).getByRole("button", { name: "Add a field to the group" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Field name" }), { target: { value: "City" } });
    save();
    await waitFor(() => expect(mockSave).toHaveBeenCalled());
    expect(JSON.parse(sent().sections[1].fields[0].objectFields)).toEqual([
      { key: "phone", label: "Phone", type: "PHONE", sortOrder: 0, required: true, builtIn: true },
      { key: "city", label: "City", type: "TEXT", sortOrder: 1 },
    ]);
  });

  it("opens the field of the group that has no name, and says so there", () => {
    render(<ProfileFieldsContainer />);
    const contacts = within(section("Emergency contacts"));
    fireEvent.click(contacts.getByRole("button", { name: "Add a field to the group" }));
    fireEvent.click(contacts.getByRole("button", { name: "Open Phone" }));
    save();
    expect(mockSave).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Field name" })).toHaveValue("");
  });

  it("finds what an emergency contact holds", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a field" }), { target: { value: "phone" } });
    expect(section("Emergency contacts")).toHaveTextContent("Phone");
  });

  it("has nothing to save once a change is put back by hand", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Laptop" }));
    fireEvent.click(screen.getByRole("switch", { name: "Required" }));
    expect(screen.getByText("1 change")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch", { name: "Required" }));
    expect(screen.getByText("All changes are saved.")).toBeInTheDocument();
  });

  it("finds fields in their sections, and says when there are none", () => {
    render(<ProfileFieldsContainer />);
    const find = screen.getByRole("textbox", { name: "Find a field" });
    fireEvent.change(find, { target: { value: "lap" } });
    expect(screen.queryByRole("region", { name: "Employment" })).not.toBeInTheDocument();
    expect(section("Equipment")).toHaveTextContent("Laptop");
    fireEvent.change(find, { target: { value: "passport" } });
    expect(screen.getByText("No field called “passport”")).toBeInTheDocument();
  });

  it("leaves every action out for a reader, and Delete for who may only edit", () => {
    mockActions = ["VIEW", "EDIT"];
    const { unmount } = render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Laptop" }));
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    unmount();
    mockActions = ["VIEW"];
    render(<ProfileFieldsContainer />);
    expect(screen.getByText("Laptop")).toBeInTheDocument();
    expect(screen.queryAllByRole("button")).toEqual([]);
  });

  it("goes back to what is saved on Cancel", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Laptop" }));
    fireEvent.click(screen.getByRole("switch", { name: "Required" }));
    act(() => screen.getByRole("button", { name: "Cancel" }).click());
    expect(screen.getByText("All changes are saved.")).toBeInTheDocument();
  });

  it("saves a name typed into Add a field without Enter", async () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Equipment")).getByRole("button", { name: "Add a field" }));
    fireEvent.change(screen.getByRole("textbox", { name: "New field" }), { target: { value: "Serial number" } });
    expect(screen.getByText("1 change")).toBeInTheDocument();
    save();
    await waitFor(() => expect(sent().sections[2].fields.map((one: { name: string }) => one.name)).toEqual(["Laptop", "Serial number"]));
  });

  it("opens a choice typed without Enter instead of saving it with no options", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.click(within(section("Equipment")).getByRole("button", { name: "Add a field" }));
    fireEvent.change(screen.getByRole("textbox", { name: "New field" }), { target: { value: "Shoe size" } });
    save();
    expect(mockSave).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: "Option 1" })).toBeInTheDocument();
  });

  it("finds a section by its name and shows it whole", () => {
    render(<ProfileFieldsContainer />);
    fireEvent.change(screen.getByRole("textbox", { name: "Find a field" }), { target: { value: "equip" } });
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(section("Equipment")).toHaveTextContent("Laptop");
  });

  it("asks before a saved field of a group goes, and not for one just added", async () => {
    mockPage.sections[1].attributes[0].objectFields = JSON.stringify([
      { key: "phone", label: "Phone", type: "PHONE", sortOrder: 0, builtIn: true },
      { key: "city", label: "City", type: "TEXT", sortOrder: 1 },
    ]);
    render(<ProfileFieldsContainer />);
    const contacts = within(section("Emergency contacts"));
    fireEvent.click(contacts.getByRole("button", { name: "Add a field to the group" }));
    fireEvent.click(contacts.getByRole("button", { name: "Delete" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    fireEvent.click(contacts.getByRole("button", { name: "Open City" }));
    fireEvent.click(contacts.getByRole("button", { name: "Delete" }));
    fireEvent.click(within(screen.getByRole("alertdialog", { name: "Delete City?" })).getByRole("button", { name: "Delete" }));
    save();
    await waitFor(() => expect(sent().sections[1].fields[0].objectFields).not.toContain("city"));
  });

  it("names the options taken off, so one it never saw is kept", async () => {
    mockPage.sections[2].attributes = [attribute("laptop", "Laptop", {
      type: AttributeType.SELECT,
      options: ["Mac", "Windows"].map((value, index) => partialMock<AttributeOption>({ id: value, value, color: null, sortOrder: index })),
    })];
    render(<ProfileFieldsContainer />);
    fireEvent.click(screen.getByRole("button", { name: "Open Laptop" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove Windows" }));
    save();
    await waitFor(() => expect(sent().deletedOptions).toEqual(["Windows"]));
  });
});
