import { ownSelfDescribedFields, selfDescribedPatch } from "./ownFields";

describe("the welcome's self-described fields (P6)", () => {
  it("lists the preferred name and the pronouns the server sent, in a fixed order", () => {
    const fields = [{ id: "attr:1" }, { id: "sys:pronouns" }, { id: "sys:preferred_name" }] as never;
    expect(ownSelfDescribedFields({ fields })).toEqual(["sys:preferred_name", "sys:pronouns"]);
    expect(ownSelfDescribedFields(undefined)).toEqual([]);
  });

  it("sends only what moved, trimmed, with an empty string to clear", () => {
    const both = ["sys:preferred_name", "sys:pronouns"] as const;
    expect(selfDescribedPatch([...both], { "sys:preferred_name": " Addie ", "sys:pronouns": "SHE" }, {}))
      .toEqual({ preferredName: "Addie", pronouns: "SHE" });
    expect(selfDescribedPatch([...both], { "sys:preferred_name": "Addie", "sys:pronouns": "SHE" },
      { "sys:preferred_name": "Addie", "sys:pronouns": "SHE" })).toEqual({});
    expect(selfDescribedPatch([...both], { "sys:pronouns": "" }, { "sys:pronouns": "HE" })).toEqual({ pronouns: "" });
  });
});
