import { mergeByDue } from "./mergeByDue";

const names = (sendings: { id: string; expiresAt: string }[], signings: { id: string; due: string | null }[]) =>
  mergeByDue(sendings, signings, (s) => s.due).map((row) => ("sending" in row ? row.sending.id : row.signing.id));

it("sets the sendings among those still out by due date, and before every closed one", () => {
  const sendings = [
    { id: "late", expiresAt: "2027-02-20T10:00:00Z" },
    { id: "early", expiresAt: "2027-01-05T10:00:00Z" },
  ];
  const signings = [{ id: "a", due: "2027-01-01T10:00:00Z" }, { id: "b", due: "2027-01-29T10:00:00Z" }, { id: "closed", due: null }];
  expect(names(sendings, signings)).toEqual(["a", "early", "b", "late", "closed"]);
  expect(names(sendings, [])).toEqual(["early", "late"]);
});
