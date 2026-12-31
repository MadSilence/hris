import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import { PersonalInfoContainer } from "./PersonalInfoContainer";
import { AttributeType, type AttributeGroupKey, type ProfileSystemField } from "@/models/attribute";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { User } from "@/models/user/User";
import type { FieldDTO } from "@/models/user/fields";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { useUserFields } from "@/components/hooks/useUserFields";
import { partialMock } from "@/test/types";
import type { DetailsChoice, DetailsRequest, ProfileChange } from "@/models/profileChanges";
import { terminateUserAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { CalendarFieldProps } from "@/components/modules/publicHolidays/CalendarField";
import type { PersonHolidayCalendar } from "@/models/publicHolidays/holidayCalendars";
import type { PersonOvertime } from "@/models/salary";
import { cancelPlannedOvertimeAction, updatePersonOvertimeAction } from "@/components/modules/salary/actions/salaryActions";

jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups");
jest.mock("@/components/hooks/useUserFields");
jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction");
const mockSetDirty = jest.fn();
jest.mock("@/components/hooks/ProfileEditGuard", () => ({
  useProfileEditGuard: () => ({ setDirty: mockSetDirty, isDirty: false }),
}));
// Scheduled changes have their own tests (ScheduledChanges/); here nothing is scheduled.
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserScheduledChanges", () => ({
  useUserScheduledChanges: () => ({ data: [] }),
}));
// Provenance and the person's automation runs have their own tests; here there is neither.
jest.mock("@/components/modules/automations/hooks", () => ({
  useAssignmentProvenance: () => ({ data: undefined }),
}));
jest.mock("@/components/hooks/useReferenceOptions", () => ({ useReferenceOptions: () => ({ options: [], isLoading: false }) }));
jest.mock("@/components/auth/useAccess", () => ({
  ...jest.requireActual("@/components/auth/useAccess"),
  useCanAccess: (resource: string, action: string) => mockGranted.includes(`${resource}:${action}`),
}));
let mockGranted: string[] = [];
let mockHolidayCalendar: PersonHolidayCalendar | undefined;
const mockSetHolidayCalendar = jest.fn();
jest.mock("@/components/modules/publicHolidays/data", () => ({
  usePersonHolidayCalendar: () => ({ data: mockHolidayCalendar }),
  useHolidayMutation: () => ({ mutateAsync: mockSetHolidayCalendar }),
}));
jest.mock("@/components/modules/publicHolidays/CalendarMark", () => ({ CalendarMark: () => null }));
// The field's own list is its test; here it only offers what the row adds, and one country.
jest.mock("@/components/modules/publicHolidays/CalendarField", () => ({
  CalendarField: ({ extra = [], onChange }: CalendarFieldProps) => (
    <>
      {extra.map((one) => <button type="button" key={one.kind} onClick={() => onChange({ kind: one.kind })}>{one.label}</button>)}
      <button type="button" onClick={() => onChange({ kind: "COUNTRY", countryCode: "PL", regionCode: null })}>Poland</button>
    </>
  ),
}));
jest.mock(
  "@/components/modules/timeOff/balances/hooks/useEmployeeTimeOffBalancesByUser",
  () => ({ useEmployeeTimeOffBalancesByUser: () => ({ data: undefined }) }),
);
jest.mock("@/components/modules/timeOff/data/useTimeOffPolicies", () => ({
  useTimeOffPolicies: () => ({ data: undefined }),
}));
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useSetInactive", () => ({ useSetInactive: () => ({ isBusy: false, error: null }) }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "reader", impersonating: false }),
}));
const mockInvalidateEmployment = jest.fn();
jest.mock("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions", () => ({
  ...jest.requireActual("@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions"),
  terminateUserAction: jest.fn(),
}));
// No employment record behind the fields: the card shows only the rows the tab draws.
jest.mock("@/components/hooks/useCompanyToday", () => ({ useCompanyToday: () => "2026-12-25" }));
jest.mock("@/components/modules/organization/modules/profile/hooks/useUserEmployments", () => ({
  useCurrentEmployment: () => ({ data: undefined }),
  useUserEmployments: () => ({ data: [] }),
  useRehireCancelPreview: () => ({ data: undefined, isLoading: false }),
  useLeaveBefore: () => ({ data: undefined }),
  useRefreshPerson: () => mockInvalidateEmployment,
  usePositionHistory: () => ({ data: undefined }),
}));

let mockChanges: ProfileChange[] = [];
let mockRequests: DetailsRequest[] = [];
let mockToAsk: DetailsChoice[] = [];
const mockApprove = jest.fn();
const mockTakeBack = jest.fn();
const mockInvalidateChanges = jest.fn();
jest.mock("@/components/modules/profileChanges/hooks", () => ({
  useFieldNames: jest.requireActual("@/components/modules/profileChanges/hooks/useFieldNames").useFieldNames,
  useProfileChanges: () => ({ data: mockChanges }),
  useMyDetailsRequests: (enabled: boolean) => ({ data: enabled ? mockRequests : undefined }),
  useDetailsChoices: (_ids: string[], enabled: boolean) => ({ data: enabled ? { choices: mockToAsk, people: 1 } : undefined }),
  useInvalidateProfileChanges: () => mockInvalidateChanges,
  useAnswerProfileChanges: () => ({ busy: false, approve: mockApprove, takeBack: mockTakeBack }),
}));

// Overtime is the salary module's read; a test that needs it sets `mockOvertime`.
let mockOvertime: PersonOvertime | undefined;
const mockInvalidateSalary = jest.fn();
jest.mock("@/components/modules/salary/hooks", () => ({
  usePersonOvertime: (_userId: string, enabled: boolean) => ({ data: enabled ? mockOvertime : undefined }),
  useInvalidateSalary: () => mockInvalidateSalary,
}));
jest.mock("@/components/modules/salary/actions/salaryActions", () => ({
  updatePersonOvertimeAction: jest.fn(),
  cancelPlannedOvertimeAction: jest.fn(),
}));
jest.mock("@/components/modules/timeOff/data/useLeaveTypes", () => ({
  useLeaveTypes: () => ({ data: [{ id: "lt-1", name: "Annual leave", status: "ACTIVE" }], isLoading: false }),
}));

const attribute = (over: Partial<Attribute>): Attribute =>
  partialMock<Attribute>({
    id: "a1",
    name: "Attribute",
    type: AttributeType.TEXT,
    sortOrder: 0,
    options: [],
    ...over,
  });

const group = (
  attributes: Attribute[],
  over: Partial<AttributeGroup> = {}
): AttributeGroup =>
  partialMock<AttributeGroup>({
    id: "g1",
    name: "Details",
    sortOrder: 0,
    attributes,
    ...over,
  });

const user = (over: Partial<User>): User =>
  partialMock<User>({
    id: "u1",
    firstName: "Ada",
    lastName: "Lovelace",
    custom: {},
    ...over,
  });

const place = (fieldId: string, sortOrder: number, required = false) =>
  partialMock<ProfileSystemField>({ fieldId, sortOrder, block: 0, required, hidden: false });
/** Where noddo's own fields stand; a test's own group of the same key keeps its attributes and gets the places. */
const NODDO: { name: string; systemKey: AttributeGroupKey; systemFields: ProfileSystemField[] }[] = [
  { name: "Employment", systemKey: "EMPLOYMENT", systemFields: [
    place("sys:email", 1, true), place("sys:hire_date", 2, true), place("sys:employment_type", 3, true), place("sys:probation_end", 4),
    place("sys:job", 5, true), place("sys:level", 6), place("sys:department", 7), place("sys:team", 8), place("sys:manager", 9),
    place("sys:office", 10), place("derived:work_schedule", 11),
  ] },
  { name: "Personal", systemKey: "PERSONAL", systemFields: [
    place("sys:first_name", 1, true), place("sys:last_name", 2, true), place("sys:preferred_name", 3), place("sys:date_of_birth", 4),
  ] },
  { name: "Payroll", systemKey: "PAYROLL", systemFields: [] },
];
const mockGroups = (groups: AttributeGroup[], isLoading = false) => {
  const data = [
    ...NODDO.map((one, index) => {
      const own = groups.find((g) => g.systemKey === one.systemKey);
      return own ? { ...own, systemFields: one.systemFields } : group([], { id: one.systemKey, sortOrder: index - 10, ...one });
    }),
    ...groups.filter((g) => !NODDO.some((one) => one.systemKey === g.systemKey)),
  ];
  (useAttributeGroups as jest.Mock).mockReturnValue({ data, isLoading, error: null });
};

beforeEach(() => {
  jest.clearAllMocks();
  mockOvertime = undefined;
  mockChanges = [];
  mockRequests = [];
  mockToAsk = [];
  mockGranted = [];
  mockHolidayCalendar = undefined;
  mockSetHolidayCalendar.mockResolvedValue(undefined);
  (useUserFields as jest.Mock).mockReturnValue({ data: [], isLoading: false });
  (updateUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
});

describe("PersonalInfoContainer — what the caller may see", () => {
  it("renders only the attributes present in fieldAccess", () => {
    // The visibility filter is the whole point: an attribute the server did not grant must not be
    // listed at all, not listed-and-empty.
    mockGroups([
      group([
        attribute({ id: "visible", name: "City" }),
        attribute({ id: "hidden", name: "Salary band" }),
      ]),
    ]);

    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:visible": "VIEW" } })}/>);

    expect(screen.getByText("City")).toBeInTheDocument();
    expect(screen.queryByText("Salary band")).not.toBeInTheDocument();
  });

  /**
   * An option arrives as `{ id, label }` and is displayed by its label. The id is the identity —
   * matching on the text is what let a rename of an option quietly change what a filter meant.
   */
  it("reads a SELECT value as the pair the API sends", () => {
    mockGroups([
      group([
        attribute({
          id: "a1",
          name: "Employment type",
          type: AttributeType.SELECT,
          options: [{ id: "opt:9c21", value: "Contractor", sortOrder: 0 }],
        } as Partial<Attribute>),
      ]),
    ]);

    render(
      <PersonalInfoContainer
        user={user({
          fieldAccess: { "attr:a1": "VIEW" },
          custom: { "attr:a1": { id: "opt:9c21", label: "Contractor" } },
        })}
      />
    );

    expect(screen.getByText("Contractor")).toBeInTheDocument();
  });

  /**
   * The shapes the app really gets: `/groups` spells an option id bare, a person's value spells it `opt:<uuid>`.
   * Compared as strings they never match, and every SELECT and MULTI_SELECT value printed as `opt:…`.
   */
  it("labels an option whose id the definitions spell without the prefix", () => {
    mockGroups([
      group([
        attribute({
          id: "a1",
          name: "Pronouns",
          type: AttributeType.SELECT,
          options: [{ id: "9c21", value: "They/Them", sortOrder: 0 }],
        } as Partial<Attribute>),
        attribute({
          id: "a2",
          name: "Skills",
          type: AttributeType.MULTI_SELECT,
          options: [
            { id: "b1", value: "Go", sortOrder: 0 },
            { id: "b2", value: "SQL", sortOrder: 1 },
          ],
        } as Partial<Attribute>),
      ]),
    ]);

    render(
      <PersonalInfoContainer
        user={user({
          fieldAccess: { "attr:a1": "VIEW", "attr:a2": "VIEW" },
          custom: {
            "attr:a1": { id: "opt:9c21", label: "They/Them" },
            "attr:a2": [{ id: "opt:b1", label: "Go" }, { id: "opt:b2", label: "SQL" }],
          },
        })}
      />
    );

    expect(screen.getByText("They/Them")).toBeInTheDocument();
    expect(screen.getByText("Go")).toBeInTheDocument();
    expect(screen.getByText("SQL")).toBeInTheDocument();
    expect(screen.queryByText(/opt:/)).not.toBeInTheDocument();
  });

  it("offers no Edit to a reader who may change nothing, and no Add on an empty value", () => {
    mockGroups([group([attribute({ id: "a1", name: "City" }), attribute({ id: "a2", name: "Floor" })])]);

    render(
      <PersonalInfoContainer
        user={user({ fieldAccess: { "attr:a1": "VIEW", "attr:a2": "VIEW" }, custom: { "attr:a1": "Berlin" } })}
      />
    );

    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    // The empty one is its name alone — no "Add", no "Not set".
    expect(screen.getByText("Floor")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Add Floor" })).not.toBeInTheDocument();
    expect(screen.queryByText("Not set")).not.toBeInTheDocument();
  });

  it("waits for the field catalogue before painting", () => {
    // Rendering while `useUserFields` is still in flight showed a profile with no system-field sections.
    mockGroups([group([attribute({ id: "a1", name: "City" })])]);
    (useUserFields as jest.Mock).mockReturnValue({ data: undefined, isLoading: true });

    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a1": "VIEW" } })}/>);

    expect(screen.queryByText("City")).not.toBeInTheDocument();
  });

  it("says it could not load, and loads again on Try again", () => {
    const refetch = jest.fn();
    (useAttributeGroups as jest.Mock).mockReturnValue({ data: undefined, isLoading: false, error: new Error("boom"), refetch });
    (useUserFields as jest.Mock).mockReturnValue({ data: [], isLoading: false, refetch: jest.fn() });

    render(<PersonalInfoContainer user={user({})}/>);

    expect(screen.getByText("We couldn’t load personal info")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
    expect(refetch).toHaveBeenCalled();
  });
});

describe("PersonalInfoContainer — the sections", () => {
  const field = (over: Partial<FieldDTO>): FieldDTO =>
    partialMock<FieldDTO>({ isSystem: true, type: AttributeType.TEXT, level: "READ", ...over });

  it("lists the sections in the company's order and under its names — in the contents too", () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [
        field({ id: "sys:first_name", label: "First name", group: "Account" }),
        field({ id: "sys:job", label: "Job", group: "Organization" }),
      ],
      isLoading: false,
    });
    mockGroups([
      group([attribute({ id: "a1", name: "Shoe size" })], { id: "g1", name: "Extras", sortOrder: -20 }),
      group([attribute({ id: "a2", name: "IBAN", systemKey: "IBAN" })], { id: "g2", name: "Bankverbindung", systemKey: "BANK_DETAILS", sortOrder: 1 }),
    ]);
    render(
      <PersonalInfoContainer
        user={user({
          jobName: "Analyst",
          fieldAccess: { "sys:first_name": "VIEW", "sys:job": "VIEW", "attr:a1": "VIEW", "attr:a2": "VIEW" },
        })}
      />
    );

    const sectionIds = Array.from(document.querySelectorAll("section[data-group-id]")).map((el) =>
      el.getAttribute("data-group-id")
    );
    expect(sectionIds).toEqual(["g1", "section:employment", "section:personal", "section:bank"]);
    const contents = screen.getByRole("navigation", { name: "Sections" });
    expect(Array.from(contents.querySelectorAll("button")).map((b) => b.textContent)).toEqual([
      "Extras",
      "Employment",
      "Personal",
      "Bankverbindung",
    ]);
  });

  it("draws no Level row for a person with no job, and one beside a job", () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [
        field({ id: "sys:job", label: "Job", group: "Organization" }),
        field({ id: "sys:level", label: "Level", group: "Organization" }),
      ],
      isLoading: false,
    });
    mockGroups([]);
    const access = { "sys:job": "VIEW" as const, "sys:level": "VIEW" as const };
    const { rerender } = render(<PersonalInfoContainer user={user({ fieldAccess: access })}/>);
    expect(screen.queryByText("Level")).not.toBeInTheDocument();

    rerender(<PersonalInfoContainer user={user({ jobId: "j1", jobName: "Analyst", fieldAccess: access })}/>);
    expect(screen.getByText("Level")).toBeInTheDocument();
  });

  it("opens bank details hidden and shows them on the eye", () => {
    mockGroups([group([attribute({ id: "a2", name: "IBAN", systemKey: "IBAN" })], { id: "g2", name: "Bank details", systemKey: "BANK_DETAILS" })]);
    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a2": "VIEW" }, custom: { "attr:a2": "LT12 1000" } })}/>);

    expect(screen.queryByText("LT12 1000")).not.toBeInTheDocument();
    expect(screen.getByText("•••• ••••")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Show bank details" }));
    expect(screen.getByText("LT12 1000")).toBeInTheDocument();
  });

  it("shows one's own bank details in full, with no eye", () => {
    mockGroups([group([attribute({ id: "a2", name: "IBAN", systemKey: "IBAN" })], { id: "g2", name: "Bank details", systemKey: "BANK_DETAILS" })]);
    render(<PersonalInfoContainer user={user({ id: "reader", fieldAccess: { "attr:a2": "VIEW" }, custom: { "attr:a2": "LT12 1000" } })}/>);

    expect(screen.getByText("LT12 1000")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Show bank details" })).not.toBeInTheDocument();
  });

  it("draws no section for fields the server withheld", () => {
    mockGroups([group([attribute({ id: "a2", name: "IBAN", systemKey: "IBAN" })], { id: "g2", name: "Bank details", systemKey: "BANK_DETAILS" })]);
    render(<PersonalInfoContainer user={user({ fieldAccess: {}, custom: {} })}/>);

    expect(screen.queryByText("Bank details")).not.toBeInTheDocument();
  });
});

describe("PersonalInfoContainer — one Edit, one Save", () => {
  const twoGroups = () => [
    group([attribute({ id: "a1", name: "City" })]),
    group([attribute({ id: "a2", name: "Shirt size" })], { id: "g2", name: "Extras", sortOrder: 1 }),
  ];

  const bothEditable = (custom: Record<string, unknown> = { "attr:a1": "Berlin", "attr:a2": "M" }) =>
    user({ fieldAccess: { "attr:a1": "EDIT", "attr:a2": "EDIT" }, custom });

  const edit = () => fireEvent.click(screen.getByRole("button", { name: "Edit" }));

  it("opens every field the reader may write at once", () => {
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();

    expect(screen.getByDisplayValue("Berlin")).toBeInTheDocument();
    expect(screen.getByDisplayValue("M")).toBeInTheDocument();
    // With nothing changed the pill says only Cancel · Save, and Cancel leaves at once.
    expect(screen.queryByText(/change/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByText("Berlin")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it("drops the end of employment with nothing left to save when the last day is taken back", () => {
    mockGroups(twoGroups());
    const ending: User = { ...bothEditable(), capabilities: { "PEOPLE.PROFILE": ["MANAGE"] }, terminationDate: "2027-01-08", terminationReason: "VOLUNTARY" };
    const { rerender } = render(<PersonalInfoContainer user={ending}/>);
    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });

    rerender(<PersonalInfoContainer user={{ ...ending, terminationDate: null, terminationReason: null }}/>);

    expect(screen.getByText("1 change")).toBeInTheDocument();
  });

  it.each([
    ["follows the version its own ending moved", 4, 5],
    ["still says a colleague saved first when they had", 6, 4],
  ])("saves the ending with the other fields, and %s", async (_what, atSave, sent) => {
    mockGroups(twoGroups());
    (terminateUserAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    mockInvalidateEmployment.mockResolvedValue({ version: atSave + 1 });
    (useUserFields as jest.Mock).mockReturnValue({
      data: [partialMock<FieldDTO>({ id: "sys:hire_date", key: "hire_date", label: "Hire date", group: "Employment", isSystem: true, type: AttributeType.DATE, level: "READ" })], isLoading: false,
    });
    const ending: User = {
      ...bothEditable(), fieldAccess: { "attr:a1": "EDIT", "sys:hire_date": "VIEW" }, version: 4, capabilities: { "PEOPLE.PROFILE": ["MANAGE"] }, terminationDate: "2027-01-08", terminationReason: "VOLUNTARY",
    };
    const { rerender } = render(<PersonalInfoContainer user={ending}/>);
    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.change(document.querySelector("textarea")!, { target: { value: "Moving abroad" } });
    rerender(<PersonalInfoContainer user={{ ...ending, version: atSave }}/>);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledTimes(1));
    expect(updateUserAction).toHaveBeenCalledWith({ userId: "u1", version: sent, attributes: { a1: "Hamburg" } });
  });

  it("counts the changes, arms the leave guard, and says what a field was with an Undo", () => {
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();
    expect(mockSetDirty).toHaveBeenLastCalledWith(false, expect.any(Function), expect.any(Number));

    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    expect(screen.getByText("1 change")).toBeInTheDocument();
    expect(mockSetDirty).toHaveBeenLastCalledWith(true, expect.any(Function), expect.any(Number));
    expect(screen.getByText("Berlin").tagName).toBe("SPAN");
    expect(screen.getByText("Berlin").closest("s")).not.toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByDisplayValue("Berlin")).toBeInTheDocument();
    expect(screen.queryByText("1 change")).not.toBeInTheDocument();
  });

  it("saves every change in one request, goes back to reading and says so", async () => {
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.change(screen.getByDisplayValue("M"), { target: { value: "L" } });
    expect(screen.getByText("2 changes")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledTimes(1));
    expect(updateUserAction).toHaveBeenCalledWith({
      userId: "u1",
      attributes: { a1: "Hamburg", a2: "L" },
    });
    await waitFor(() => expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument());
    expect(showSuccess).toHaveBeenCalledWith("Changes saved");
  });

  it.each([
    ["a yes/no", AttributeType.CHECKBOX, "false", () => fireEvent.click(screen.getByRole("radio", { name: "Yes" })), "true"],
    ["a text the server trims", AttributeType.TEXT, "Berlin",
      () => fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg " } }), "Hamburg"],
  ])("has nothing unsaved after a save of %s", async (_what, type, before, change, after) => {
    mockGroups([group([attribute({ id: "a1", name: "City", type })])]);
    const person = user({ fieldAccess: { "attr:a1": "EDIT" }, custom: { "attr:a1": before } });
    const { rerender } = render(<PersonalInfoContainer user={person}/>);
    // The person comes back in the server's form before the save is over.
    mockInvalidateEmployment.mockImplementation(async () => {
      act(() => rerender(<PersonalInfoContainer user={{ ...person, custom: { "attr:a1": after } }}/>));
    });

    edit();
    change();
    expect(mockSetDirty).toHaveBeenLastCalledWith(true, expect.any(Function), expect.any(Number));
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("button", { name: "Edit" })).toBeInTheDocument();
    expect(mockInvalidateEmployment).toHaveBeenCalledWith("u1");
    expect(mockSetDirty).toHaveBeenLastCalledWith(false, expect.any(Function), expect.any(Number));
  });

  it("counts no change when a yes/no is put back", () => {
    mockGroups([group([attribute({ id: "a1", name: "Remote", type: AttributeType.CHECKBOX })])]);
    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a1": "EDIT" }, custom: { "attr:a1": "false" } })}/>);

    edit();
    fireEvent.click(screen.getByRole("radio", { name: "Yes" }));
    expect(screen.getByText("1 change")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "No" }));
    expect(screen.queryByText("1 change")).not.toBeInTheDocument();
  });

  it("says so and keeps the draft when the save never comes back", async () => {
    mockGroups(twoGroups());
    (updateUserAction as jest.Mock).mockRejectedValue(new TypeError("Failed to fetch"));
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText(fallbackErrorMessage())).toBeInTheDocument();
    expect(screen.getByDisplayValue("Hamburg")).toBeInTheDocument();
  });

  it("asks before throwing changes away on Cancel", () => {
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.getByText("You have 1 unsaved change")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.getByDisplayValue("Hamburg")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    fireEvent.click(screen.getByRole("button", { name: "Don’t save" }));
    expect(screen.getByText("Berlin")).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Hamburg")).not.toBeInTheDocument();
    expect(updateUserAction).not.toHaveBeenCalled();
  });

  it("does not save while a required field is being cleared, and says so beside it", () => {
    // `required` means "cannot be cleared", the rule the server enforces — not "must be filled", which made one
    // never-filled required attribute freeze every other edit on the page.
    mockGroups([group([attribute({ id: "a1", name: "City", required: true })])]);

    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a1": "EDIT" }, custom: { "attr:a1": "Berlin" } })}/>);
    edit();

    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "" } });
    expect(screen.getByText("Add city")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(updateUserAction).not.toHaveBeenCalled();
  });

  it("leaves a required field that was already empty alone", async () => {
    mockGroups([
      group([
        attribute({ id: "a1", name: "City" }),
        attribute({ id: "a2", name: "Country", required: true }),
      ]),
    ]);

    render(
      <PersonalInfoContainer
        user={user({ fieldAccess: { "attr:a1": "EDIT", "attr:a2": "EDIT" }, custom: { "attr:a1": "Berlin" } })}
      />
    );
    edit();

    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(updateUserAction).toHaveBeenCalled());
  });

  it("opens Edit on an empty field's Add, with that field focused", () => {
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable({ "attr:a1": "Berlin" })}/>);

    fireEvent.click(screen.getByRole("button", { name: "Add Shirt size" }));

    const row = document.querySelector("[data-record-field='attr:a2']")!;
    expect(row.querySelector("input")).toHaveFocus();
  });

  it("keeps the draft and says why when the save is refused", async () => {
    (updateUserAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR,
      errorMessage: "Somebody else saved this profile. Reload and try again.",
    });
    mockGroups(twoGroups());
    render(<PersonalInfoContainer user={bothEditable()}/>);

    edit();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Somebody else saved this profile.");
    expect(screen.getByDisplayValue("Hamburg")).toBeInTheDocument();
  });
});

/** Built-in fields and custom attributes travel in the same request. */
describe("PersonalInfoContainer — system fields in the same save", () => {
  const field = (over: Partial<FieldDTO>): FieldDTO =>
    partialMock<FieldDTO>({ isSystem: true, type: AttributeType.TEXT, level: "EDIT", ...over });

  it("sends a name and a custom value together, with the version editing started from", async () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [
        field({ id: "sys:first_name", key: "first_name", label: "First name", group: "Account" }),
        field({ id: "sys:last_name", key: "last_name", label: "Last name", group: "Account" }),
      ],
      isLoading: false,
    });
    mockGroups([group([attribute({ id: "a1", name: "City" })])]);
    render(
      <PersonalInfoContainer
        user={user({
          version: 4,
          custom: { "attr:a1": "Berlin" },
          fieldAccess: { "sys:first_name": "EDIT", "sys:last_name": "VIEW", "attr:a1": "EDIT" },
        })}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByDisplayValue("Ada"), { target: { value: "Augusta" } });
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });

    expect(screen.getByText("2 changes")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledTimes(1));
    // The last name is view-only here, so it is neither an editor nor in the patch.
    expect(screen.queryByDisplayValue("Lovelace")).not.toBeInTheDocument();
    expect(updateUserAction).toHaveBeenCalledWith({
      userId: "u1",
      version: 4,
      firstName: "Augusta",
      attributes: { a1: "Hamburg" },
    });
  });

  it("takes in what somebody else saved, keeps what was typed and marks a field both changed", async () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [
        field({ id: "sys:first_name", key: "first_name", label: "First name", group: "Account" }),
        field({ id: "sys:last_name", key: "last_name", label: "Last name", group: "Account" }),
      ],
      isLoading: false,
    });
    mockGroups([group([attribute({ id: "a1", name: "City" }), attribute({ id: "a2", name: "Desk" })])]);
    const mine = user({
      version: 4,
      custom: { "attr:a1": "Berlin", "attr:a2": "12" },
      fieldAccess: { "sys:first_name": "EDIT", "sys:last_name": "EDIT", "attr:a1": "EDIT", "attr:a2": "EDIT" },
    });
    const theirs = { ...mine, version: 5, lastName: "King", custom: { "attr:a1": "Paris", "attr:a2": "14" } };
    const { rerender } = render(<PersonalInfoContainer user={mine}/>);
    (updateUserAction as jest.Mock).mockResolvedValueOnce({ status: ActionStatus.ERROR, code: "E00409", errorMessage: "x" });
    mockInvalidateEmployment.mockImplementation(async () => {
      rerender(<PersonalInfoContainer user={theirs}/>);
      return theirs;
    });

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByDisplayValue("Ada"), { target: { value: "Augusta" } });
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText(/You both changed 1 field/)).toBeInTheDocument();
    expect(screen.getByDisplayValue("King")).toBeInTheDocument();
    expect(screen.getByDisplayValue("14")).toBeInTheDocument();
    expect(screen.getByText(/Somebody else changed this to/)).toHaveTextContent("Paris");
    expect(screen.getAllByRole("button", { name: "Use theirs" })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(updateUserAction).toHaveBeenCalledTimes(2));
    expect(updateUserAction).toHaveBeenLastCalledWith({ userId: "u1", version: 5, firstName: "Augusta", attributes: { a1: "Hamburg" } });
  });

  it("will not let a filled required name be emptied", () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [field({ id: "sys:first_name", key: "first_name", label: "First name", group: "Account" })],
      isLoading: false,
    });
    mockGroups([]);
    render(<PersonalInfoContainer user={user({ fieldAccess: { "sys:first_name": "EDIT" } })}/>);

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByDisplayValue("Ada"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(screen.getByText("Add first name")).toBeInTheDocument();
    expect(updateUserAction).not.toHaveBeenCalled();
  });
});

describe("PersonalInfoContainer — Payroll and the values noddo works out", () => {
  const companyRule = {
    eligible: true, paidAs: "MONEY" as const, payKind: "RATE" as const, payValue: 1.5,
    timeOffRatio: null, leaveTypeId: null, leaveTypeName: null,
  };
  const followingCompany: PersonOvertime = {
    paySchedule: "MONTHLY", currency: "EUR", company: companyRule, own: null, effective: companyRule, followsCompany: true,
    earliestFrom: null, planned: null, version: "v1",
  };
  const payReader = (rights: ("VIEW" | "EDIT")[]) =>
    user({ fieldAccess: {}, capabilities: { "PEOPLE.SALARY": rights }, lastSalaryReview: "2026-06-01" });

  beforeEach(() => mockGroups([]));

  it("reads the overtime terms with where they come from, and the last salary review", () => {
    mockOvertime = followingCompany;
    render(<PersonalInfoContainer user={payReader(["VIEW"])}/>);

    expect(screen.getByText("Monthly")).toBeInTheDocument();
    expect(screen.getByText(/1\.5× the hourly rate · paid as money/)).toBeInTheDocument();
    expect(screen.getByText(/Company default/)).toBeInTheDocument();
    expect(screen.getByText("Last salary review")).toBeInTheDocument();
    // Pay alone may be read, not changed: no Edit.
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
  });

  it("edits overtime in the tab's Edit: one change, the exception line, saved with Save", async () => {
    mockOvertime = followingCompany;
    (updatePersonOvertimeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.click(screen.getByRole("radio", { name: "Time off" }));
    fireEvent.change(screen.getByLabelText("Time off given"), { target: { value: "2" } });

    expect(screen.getByText("1 change")).toBeInTheDocument();
    expect(screen.getByText("Different from the company settings. Saved only for Ada")).toBeInTheDocument();

    // No time off type yet: the field says so and nothing is sent.
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(screen.getByText("Pick the time off type the hours are added to.")).toBeInTheDocument();
    expect(updatePersonOvertimeAction).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("radio", { name: "Money" }));
    fireEvent.change(screen.getByLabelText("Overtime pay"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updatePersonOvertimeAction).toHaveBeenCalledWith({
      userId: "u1",
      terms: { eligible: true, paidAs: "MONEY", payKind: "RATE", payValue: 2, timeOffRatio: null, leaveTypeId: null },
      // The company's today, not this browser's.
      from: "2026-12-25",
      version: "v1",
    }));
    expect(updateUserAction).not.toHaveBeenCalled();
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Changes saved"));
  });

  it("asks which day changed terms start from, only once they change", () => {
    mockOvertime = { ...followingCompany, planned: { from: "2999-01-01", terms: { ...companyRule, payValue: 3 }, ofCompany: false } };
    render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.queryByLabelText("Applies from")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Overtime pay"), { target: { value: "2" } });
    expect(screen.getByLabelText("Applies from")).toBeInTheDocument();
    expect(screen.getByText(/This replaces the change planned for/)).toBeInTheDocument();
  });

  it("shows planned terms and takes them back", async () => {
    mockOvertime = { ...followingCompany, planned: { from: "2999-01-01", terms: { ...companyRule, payValue: 3 }, ofCompany: false } };
    (cancelPlannedOvertimeAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS });
    render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);

    expect(screen.getByText(/3× the hourly rate/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel change" }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Planned change cancelled"));
    expect(cancelPlannedOvertimeAction).toHaveBeenCalledWith({ userId: "u1" });
  });

  it("only shows the company's planned change: it is not the person's to cancel", () => {
    mockOvertime = { ...followingCompany, planned: { from: "2999-01-01", terms: { ...companyRule, payValue: 3 }, ofCompany: true } };
    render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);
    expect(screen.getByText(/3× the hourly rate/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Cancel change" })).not.toBeInTheDocument();
  });

  it("shows a refused rate under its field and stays in Edit", async () => {
    mockOvertime = followingCompany;
    (updatePersonOvertimeAction as jest.Mock).mockResolvedValue({
      status: ActionStatus.ERROR, errorMessage: "Too much", fieldErrors: { payValue: "At most 10 times the rate" },
    });
    render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);

    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Overtime pay"), { target: { value: "50" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("At most 10 times the rate")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("sends the terms it opened on, and after a colleague's save the next one goes over theirs", async () => {
    mockOvertime = followingCompany;
    (updatePersonOvertimeAction as jest.Mock).mockReset()
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, errorMessage: "Somebody else changed this", code: "E00409" })
      .mockResolvedValue({ status: ActionStatus.SUCCESS });
    const { rerender } = render(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Overtime pay"), { target: { value: "2" } });
    mockOvertime = { ...followingCompany, effective: { ...companyRule, payValue: 3 }, version: "v2" };
    rerender(<PersonalInfoContainer user={payReader(["VIEW", "EDIT"])}/>);

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Somebody else changed this")).toBeInTheDocument();
    expect(updatePersonOvertimeAction).toHaveBeenLastCalledWith(expect.objectContaining({ version: "v1" }));

    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(updatePersonOvertimeAction).toHaveBeenLastCalledWith(
      expect.objectContaining({ version: "v2", terms: expect.objectContaining({ payValue: 2 }) })));
  });

  it("names the lead of each team, linked to their profile, and draws no row without one", () => {
    const leads = [
      { teamId: "t1", teamName: "Design", lead: { id: "p1", name: "Meryem Alaoui" } },
      { teamId: "t2", teamName: "Growth", lead: { id: "p2", name: "Tomas Petrauskas" } },
    ];
    const { rerender } = render(<PersonalInfoContainer user={user({ fieldAccess: {}, teamLeads: leads })}/>);
    expect(screen.getByText("Team lead")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Meryem Alaoui/ })).toHaveAttribute("href", expect.stringContaining("p1"));
    expect(screen.getByText("Growth")).toBeInTheDocument();
    rerender(<PersonalInfoContainer user={user({ fieldAccess: {}, teamLeads: [] })}/>);
    expect(screen.queryByText("Team lead")).not.toBeInTheDocument();
  });

  it("reads the work schedule and the probation status as noddo works them out", () => {
    render(
      <PersonalInfoContainer
        user={user({
          fieldAccess: {},
          workSchedule: { workingDays: ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY"], weeklyMinutes: 2400, companyDefault: true },
          probationStatus: "PASSED",
        })}
      />
    );
    expect(screen.getByText("Mon–Fri, 40 h a week")).toBeInTheDocument();
    expect(screen.getByText("Passed")).toBeInTheDocument();
  });

  it("says what an extended probation's end was", () => {
    render(<PersonalInfoContainer user={user({ fieldAccess: {}, probationStatus: "EXTENDED", probationExtendedFrom: "2026-03-01" })}/>);
    expect(screen.getByText("Extended")).toBeInTheDocument();
    expect(screen.getByText("from 1 Mar 2026")).toBeInTheDocument();
  });

  it("offers the probation status in Edit to whoever may write its end date, and says a picked one stays", () => {
    (useUserFields as jest.Mock).mockReturnValue({
      data: [{ id: "sys:probation_end", key: "probation_end", label: "Probation end", type: AttributeType.DATE, isSystem: true, level: "EDIT" }],
      isLoading: false,
    });
    const person = user({ fieldAccess: { "sys:probation_end": "EDIT" }, probationStatus: "FAILED", probationByHand: true });
    render(<PersonalInfoContainer user={person}/>);
    expect(screen.queryByText("Set by hand, so it stays")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(screen.getByRole("combobox", { name: "Probation status" })).toHaveTextContent("Failed");
    expect(screen.getByText("Set by hand, so it stays")).toBeInTheDocument();
  });
});

describe("PersonalInfoContainer — the holiday calendar", () => {
  const fromOffice: PersonHolidayCalendar = {
    calendar: { id: "lt", name: "Lithuania", icon: null, countryCode: "LT", regionCode: null },
    noHolidays: false,
    byHand: false,
    usual: { id: "lt", name: "Lithuania", icon: null, countryCode: "LT", regionCode: null },
    usualGivenBy: "OFFICE",
    usualPlace: "Vilnius",
  };
  const edit = () => {
    mockGroups([]);
    render(<PersonalInfoContainer user={user({})}/>);
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
  };
  const save = () => fireEvent.click(screen.getByRole("button", { name: /Save/ }));
  beforeEach(() => {
    mockGranted = ["ORG.PUBLIC_HOLIDAY_CALENDAR:EDIT"];
    mockHolidayCalendar = fromOffice;
  });

  it("is only read without the right to change calendars", () => {
    mockGranted = [];
    mockGroups([]);
    render(<PersonalInfoContainer user={user({})}/>);
    expect(screen.getByText("Holiday calendar")).toBeInTheDocument();
    expect(screen.getByText("Lithuania")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
  });

  it("saves the picked calendar on its own, without a profile write", async () => {
    edit();
    fireEvent.click(screen.getByRole("button", { name: "Poland" }));
    save();
    await waitFor(() => expect(mockSetHolidayCalendar).toHaveBeenCalledWith(["u1", { kind: "COUNTRY", countryCode: "PL" }]));
    await waitFor(() => expect(showSuccess).toHaveBeenCalled());
    expect(updateUserAction).not.toHaveBeenCalled();
  });

  it("writes nothing when the pick is back where it was", async () => {
    edit();
    fireEvent.click(screen.getByRole("button", { name: "Poland" }));
    fireEvent.click(screen.getByRole("button", { name: "Same as the Vilnius office" }));
    save();
    await waitFor(() => expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument());
    expect(mockSetHolidayCalendar).not.toHaveBeenCalled();
  });

  it("keeps the pick and says why when the server refuses it", async () => {
    mockSetHolidayCalendar.mockRejectedValue(new Error("This calendar is gone"));
    edit();
    fireEvent.click(screen.getByRole("button", { name: "No public holidays" }));
    save();
    expect(await screen.findByText("This calendar is gone")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).toBeNull();
    expect(updateUserAction).not.toHaveBeenCalled();
  });

  it("does not say which country a calendar given by country comes from", () => {
    mockHolidayCalendar = { ...fromOffice, byHand: true, usualGivenBy: "COUNTRY", usualPlace: null };
    edit();
    expect(screen.getByRole("button", { name: "Their usual calendar" })).toBeInTheDocument();
  });
});

describe("PersonalInfoContainer — four writes behind one Save", () => {
  const rule = {
    eligible: true, paidAs: "MONEY" as const, payKind: "RATE" as const, payValue: 1.5,
    timeOffRatio: null, leaveTypeId: null, leaveTypeName: null,
  };
  const ok = { status: ActionStatus.SUCCESS };
  const refused = (fieldErrors?: Record<string, string>) => ({ status: ActionStatus.ERROR, errorMessage: "Refused", fieldErrors });
  let calls: string[];
  const answers = (name: string, action: unknown, answer: unknown) =>
    (action as jest.Mock).mockImplementation(async () => {
      calls.push(name);
      if (answer instanceof Error) throw answer;
      return answer;
    });

  beforeEach(() => {
    calls = [];
    mockGranted = ["ORG.PUBLIC_HOLIDAY_CALENDAR:EDIT"];
    mockHolidayCalendar = {
      calendar: { id: "lt", name: "Lithuania", icon: null, countryCode: "LT", regionCode: null }, noHolidays: false, byHand: false,
      usual: { id: "lt", name: "Lithuania", icon: null, countryCode: "LT", regionCode: null }, usualGivenBy: "OFFICE", usualPlace: "Vilnius",
    };
    mockOvertime = {
      paySchedule: "MONTHLY", currency: "EUR", company: rule, own: null, effective: rule, followsCompany: true, earliestFrom: null, planned: null, version: "v1",
    };
    (useUserFields as jest.Mock).mockReturnValue({
      data: [partialMock<FieldDTO>({ id: "sys:team", label: "Teams", isSystem: true, type: AttributeType.TEXT, level: "EDIT" })], isLoading: false,
    });
    mockGroups([group([attribute({ id: "a1", name: "City" })])]);
    mockInvalidateEmployment.mockResolvedValue({ version: 5 });
    answers("end", terminateUserAction, ok);
    answers("overtime", updatePersonOvertimeAction, ok);
    answers("holidays", mockSetHolidayCalendar, undefined);
    answers("profile", updateUserAction, ok);
  });

  const typeEverywhere = () => {
    render(
      <PersonalInfoContainer
        user={user({
          version: 4, custom: { "attr:a1": "Berlin" }, fieldAccess: { "attr:a1": "EDIT", "sys:team": "EDIT" },
          capabilities: { "PEOPLE.PROFILE": ["MANAGE"], "PEOPLE.SALARY": ["VIEW", "EDIT"] },
          terminationDate: "2027-01-08", terminationReason: "VOLUNTARY",
        })}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: "Moving abroad" } });
    fireEvent.change(screen.getByLabelText("Overtime pay"), { target: { value: "2" } });
    fireEvent.click(screen.getByRole("button", { name: "Poland" }));
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
  };
  const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

  it("sends the ending, the overtime, the calendar and the profile, in that order, and says so once", async () => {
    typeEverywhere();
    save();
    await waitFor(() => expect(showSuccess).toHaveBeenCalledTimes(1));
    expect(calls).toEqual(["end", "overtime", "holidays", "profile"]);
    expect(updateUserAction).toHaveBeenCalledWith({ userId: "u1", version: 5, attributes: { a1: "Hamburg" } });
    expect(mockInvalidateSalary).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument();
  });

  it.each<[string, string[], () => void, string, string]>([
    ["the last day", ["end"], () => answers("end", terminateUserAction, refused({ lastWorkingDay: "Too early" })), "Too early", "Last day"],
    ["the ending", ["end"], () => answers("end", terminateUserAction, refused()), "Refused", ""],
    ["an overtime field", ["end", "overtime"], () => answers("overtime", updatePersonOvertimeAction, refused({ payValue: "Too much" })), "Too much", "Overtime pay"],
    ["the overtime", ["end", "overtime"], () => answers("overtime", updatePersonOvertimeAction, refused()), "Refused", ""],
    ["the calendar", ["end", "overtime", "holidays"], () => answers("holidays", mockSetHolidayCalendar, new Error("It is gone")), "It is gone", ""],
    ["a profile field", ["end", "overtime", "holidays", "profile"], () => answers("profile", updateUserAction, refused({ teamIds: "Keep one team" })), "Keep one team", "sys:team"],
    ["the profile", ["end", "overtime", "holidays", "profile"], () => answers("profile", updateUserAction, refused()), "Refused", ""],
  ])("stops at a refusal of %s, says it there and keeps what was typed", async (_what, sent, refuse, message, place) => {
    refuse();
    typeEverywhere();
    save();

    const said = await screen.findByText(message);
    expect(calls).toEqual(sent);
    const row = said.closest("[data-record-field]");
    if (place.startsWith("sys:")) expect(row).toHaveAttribute("data-record-field", place);
    // At its field, not in the save bar, whose words are an alert of their own.
    if (place) expect(said.closest("[data-group-id]")).not.toBeNull();
    else expect(said.closest("[data-group-id]")).toBeNull();
    expect(screen.getByDisplayValue("Hamburg")).toBeInTheDocument();
    expect(showSuccess).not.toHaveBeenCalled();
  });
});

describe("PersonalInfoContainer — changes that need approval", () => {
  const bank = () => mockGroups([
    group([attribute({ id: "a1", name: "Account holder" }), attribute({ id: "a2", name: "IBAN", systemKey: "IBAN" })],
      { id: "g2", name: "Bank details", systemKey: "BANK_DETAILS" }),
    group([attribute({ id: "a3", name: "City" })], { id: "g3", name: "Extras", sortOrder: 5 }),
  ]);
  const change = (over: Partial<ProfileChange>): ProfileChange => ({
    id: "c1", field: "attr:a2", label: "IBAN", type: "TEXT", sectionKey: "BANK_DETAILS", status: "WAITING", value: "LT12 4417",
    empties: false, askedAt: "2026-12-25T10:00:00Z", mayDecide: false, decidedBy: null, comment: null, ...over,
  });
  const own = (custom: Record<string, unknown> = {}) =>
    user({ id: "reader", version: 3, fieldAccess: { "attr:a1": "ASK", "attr:a2": "ASK", "attr:a3": "EDIT" }, custom });
  const edit = () => fireEvent.click(screen.getByRole("button", { name: "Edit" }));

  it("says before Save that the change waits, once for a section where everything does, and after it what waits", async () => {
    bank();
    render(<PersonalInfoContainer user={own({ "attr:a3": "Berlin" })}/>);
    edit();
    expect(screen.getByText("An admin approves these before they’re saved")).toBeInTheDocument();
    fireEvent.change(screen.getByDisplayValue("Berlin"), { target: { value: "Hamburg" } });
    expect(screen.queryByText("An admin approves this before it’s saved")).not.toBeInTheDocument();
    fireEvent.change(screen.getAllByRole("textbox").find((box) => (box as HTMLInputElement).value === "")!, { target: { value: "Peter" } });

    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    await waitFor(() => expect(showSuccess).toHaveBeenCalledWith("Saved. Bank details are waiting for approval"));
    expect(updateUserAction).toHaveBeenCalledWith(expect.objectContaining({ attributes: { a1: "Peter", a3: "Hamburg" } }));
    expect(mockInvalidateChanges).toHaveBeenCalled();
  });

  it("shows the person their old value with the new one under it, and takes it back", () => {
    bank();
    mockChanges = [change({})];
    render(<PersonalInfoContainer user={own({ "attr:a2": "LT12 1000" })}/>);

    expect(screen.getByText("LT12 1000")).toBeInTheDocument();
    expect(screen.getByText(/is waiting for approval/)).toHaveTextContent("LT12 4417 is waiting for approval · Take back");
    fireEvent.click(screen.getByRole("button", { name: "Take back" }));
    expect(mockTakeBack).toHaveBeenCalledWith("reader", "c1");
  });

  it("opens Edit on the value that waits, and counts it as no change", () => {
    bank();
    mockChanges = [change({})];
    render(<PersonalInfoContainer user={own({ "attr:a2": "LT12 1000" })}/>);
    edit();

    expect(screen.getByDisplayValue("LT12 4417")).toBeInTheDocument();
    expect(screen.queryByText(/1 change/)).not.toBeInTheDocument();
  });

  it("says who declined it and why, and Change opens Edit", () => {
    bank();
    mockChanges = [change({ status: "DECLINED", value: null, decidedBy: "Anna", comment: "Wrong bank" })];
    render(<PersonalInfoContainer user={own()}/>);

    expect(screen.getByText(/declined it/)).toHaveTextContent("Anna declined it: “Wrong bank” · Change");
    fireEvent.click(screen.getByRole("button", { name: "Change" }));
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("gives whoever decides the whole new value and both answers, whatever the eye hides", () => {
    bank();
    mockChanges = [change({ mayDecide: true })];
    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a2": "EDIT" }, custom: { "attr:a2": "LT12 1000" } })}/>);

    expect(screen.getByText("LT12 4417")).toBeInTheDocument();
    expect(screen.getByText("Ada asks to change it from")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(mockApprove).toHaveBeenCalledWith({ userId: "u1", firstName: "Ada", what: "IBAN", ids: ["c1"] });
    fireEvent.click(screen.getByRole("button", { name: "Decline" }));
    expect(screen.getByRole("heading", { name: "Decline Ada’s IBAN?" })).toBeInTheDocument();
  });

  it("offers no answer to a colleague the server does not call a decider", () => {
    bank();
    mockChanges = [change({ mayDecide: false })];
    render(<PersonalInfoContainer user={user({ fieldAccess: { "attr:a2": "VIEW" }, custom: { "attr:a2": "LT12 1000" } })}/>);
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Take back" })).not.toBeInTheDocument();
  });
});

describe("PersonalInfoContainer — asking for details", () => {
  const fields = () => mockGroups([
    group([attribute({ id: "a1", name: "City" }), attribute({ id: "a2", name: "Hobbies" })], { id: "g3", name: "Extras" }),
  ]);
  const asked = (over: Partial<DetailsRequest["fields"][number]>) =>
    ({ field: "attr:a1", label: "City", sectionLabel: "Extras", sectionKey: null, filled: false, asks: false, ...over });

  it("offers Request beside Edit only while there is something to ask a colleague for", () => {
    fields();
    const colleague = user({ fieldAccess: { "attr:a1": "EDIT" } });
    const { unmount } = render(<PersonalInfoContainer user={colleague}/>);
    expect(screen.queryByRole("button", { name: "Request" })).not.toBeInTheDocument();
    unmount();

    mockToAsk = [{ fields: ["attr:a1"], label: "City", section: "Extras", emptyFor: 1 }];
    render(<PersonalInfoContainer user={colleague}/>);
    fireEvent.click(screen.getByRole("button", { name: "Request" }));
    expect(screen.getByRole("heading", { name: "Request details" })).toBeInTheDocument();
    expect(screen.getByText("From Ada Lovelace")).toBeInTheDocument();
  });

  it("shows the person what is still asked for, and saves what they filled in, leaving the rest for later", async () => {
    fields();
    mockRequests = [{
      taskId: "t1", dueDate: "2027-01-08", note: null,
      fields: [asked({}), asked({ field: "attr:a2", label: "Hobbies", asks: true })],
    }];
    render(<PersonalInfoContainer user={user({ id: "reader", version: 3, fieldAccess: { "attr:a1": "EDIT", "attr:a2": "ASK" } })}/>);
    expect(screen.getByText("City and hobbies")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Fill in" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("An admin approves this before it’s saved")).toBeInTheDocument();
    fireEvent.change(within(dialog).getAllByRole("textbox")[0], { target: { value: "Berlin" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledWith({ userId: "reader", version: 3, attributes: { a1: "Berlin" } }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(showSuccess).toHaveBeenCalledWith("Changes saved");
  });

  it("is gone once everything is filled in, and opens by itself from a link", () => {
    fields();
    mockRequests = [{ taskId: "t1", dueDate: null, note: null, fields: [asked({ filled: true })] }];
    const me = user({ id: "reader", fieldAccess: { "attr:a1": "EDIT" } });
    const { rerender } = render(<PersonalInfoContainer user={me} fillIn/>);
    expect(screen.queryByText("Fill in your details")).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    mockRequests = [{ taskId: "t1", dueDate: null, note: null, fields: [asked({})] }];
    rerender(<PersonalInfoContainer user={{ ...me }} fillIn/>);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
});
