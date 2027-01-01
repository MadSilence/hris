import { partialMock } from "@/test/types";
import type { User } from "@/models/user/User";
import type { FieldDTO } from "@/models/user/fields";
import { AttributeType } from "@/models/attribute/AttributeType";

const getUser = jest.fn();
const getFields = jest.fn();
const patchUser = jest.fn();
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: {
    getUser: (...a: unknown[]) => getUser(...a),
    getFields: (...a: unknown[]) => getFields(...a),
    patchUser: (...a: unknown[]) => patchUser(...a),
  },
}));

import { profileUpdateKind } from "./profileUpdate";
import { summaryInEnglish } from "../english";
/** The card as its English reader sees it: the model, and an outside client. */
const shownPreview = async (args: Parameters<typeof profileUpdateKind.preview>[0]) => {
  const preview = await profileUpdateKind.preview(args);
  return { ...preview, ...summaryInEnglish(preview) };
};

const field = (id: string, label: string, type: AttributeType, extra: Partial<FieldDTO> = {}) =>
  partialMock<FieldDTO>({ id, label, type, level: "EDIT", ...extra });

const FIELDS = [
  field("sys:hire_date", "Hire date", AttributeType.DATE),
  field("sys:manager", "Manager", AttributeType.REFERENCE),
  field("sys:department", "Department", AttributeType.REFERENCE),
  field("attr:shirt", "Shirt size", AttributeType.SELECT, { options: [{ id: "opt-l", value: "L" }] }),
  field("attr:salary", "Salary", AttributeType.NUMBER),
];

const ann = (over: Partial<User> = {}) =>
  partialMock<User>({
    id: "ann",
    firstName: "Ann",
    lastName: "Lee",
    hireDate: "2024-01-01",
    manager: null,
    custom: { "attr:shirt": { id: "opt-m", label: "M" } },
    fieldAccess: { "sys:hire_date": "EDIT", "sys:manager": "EDIT", "attr:shirt": "EDIT", "attr:salary": "VIEW" },
    ...over,
  });

beforeEach(() => {
  jest.clearAllMocks();
  getFields.mockResolvedValue(FIELDS);
  getUser.mockImplementation(async (id: string) =>
    id === "bob" ? partialMock<User>({ id: "bob", firstName: "Bob", lastName: "Ray" }) : ann(),
  );
});

const changes = [
  { field: "sys:hire_date", value: "2024-02-01" },
  { field: "sys:manager", value: "bob" },
  { field: "attr:shirt", value: "opt-l" },
];

describe("propose_profile_update", () => {
  it("shows each field from its current value to the new one, by name", async () => {
    const preview = await shownPreview({ personId: "ann", changes });
    expect(preview.title).toBe("Update Ann Lee’s profile");
    expect(preview.changes).toEqual([
      { name: "Hire date", from: "2024-01-01", to: "2024-02-01" },
      { name: "Manager", from: "", to: "Bob Ray" },
      { name: "Shirt size", from: "M", to: "L" },
    ]);
    expect(preview.blocked).toBeUndefined();
  });

  it("is blocked for a field the reader may not edit, and for one a profile edit does not write", async () => {
    const preview = await shownPreview({
      personId: "ann",
      changes: [
        { field: "attr:salary", value: "10" },
        { field: "sys:department", value: "x" },
      ],
    });
    expect(preview.blocked).toBe("You may not change Salary for this person. Department cannot be changed from here.");
  });

  it("goes stale when a field it changes was changed meanwhile", async () => {
    const before = (await shownPreview({ personId: "ann", changes })).fingerprint;
    getUser.mockResolvedValueOnce(ann({ hireDate: "2024-01-15" }));
    expect((await shownPreview({ personId: "ann", changes })).fingerprint).not.toBe(before);
  });

  it("applies as one profile patch", async () => {
    await profileUpdateKind.apply({
      personId: "ann",
      changes: [...changes, { field: "attr:salary", value: "" }],
    });
    expect(patchUser).toHaveBeenCalledWith("ann", {
      hireDate: "2024-02-01",
      managerId: "bob",
      attributes: { shirt: "opt-l", salary: null },
    });
  });
});

describe("a value the field cannot hold", () => {
  it.each([
    [AttributeType.NUMBER, "many", "a number"],
    [AttributeType.CHECKBOX, "yes", "true or false"],
    [AttributeType.DATE, "next week", "a date as YYYY-MM-DD"],
  ])("%s is refused before anything is written", async (type, value, wanted) => {
    getFields.mockResolvedValue([field("attr:x", "Extra", type)]);
    getUser.mockResolvedValue(ann({ custom: {}, fieldAccess: { "attr:x": "EDIT" } }));
    const preview = await shownPreview({ personId: "ann", changes: [{ field: "attr:x", value }] });
    expect(JSON.stringify(preview)).toContain(`Extra takes ${wanted}`);
    expect(patchUser).not.toHaveBeenCalled();
  });
});

it("clears a date or a manager by naming it, never by sending an empty text", async () => {
  await profileUpdateKind.apply({
    personId: "ann",
    changes: ["sys:probation_end", "sys:contract_end", "sys:date_of_birth", "sys:manager"].map((id) => ({ field: id, value: "" })),
  });
  expect(patchUser).toHaveBeenCalledTimes(1);
  const [, payload] = patchUser.mock.calls[0];
  expect([...payload.clear].sort()).toEqual(["contractEnd", "dateOfBirth", "managerId", "probationEnd"]);
  expect(payload).not.toHaveProperty("probationEnd");
});
