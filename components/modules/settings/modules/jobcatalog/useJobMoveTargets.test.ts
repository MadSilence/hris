import type { Job, JobFamily } from "@/models/job";
import { partialMock } from "@/test/types";
import { jobMoveTargets } from "./useJobMoveTargets";

const job = (id: string, name: string, archived = false) => partialMock<Job>({ id, name, archived, level: null, assignedUsersCount: 0 });
const families = [
  partialMock<JobFamily>({ id: "eng", name: "Engineering", archived: false, jobs: [job("b1", "Backend", true), job("b2", "Backend"), job("d1", "Data")] }),
  partialMock<JobFamily>({ id: "sales", name: "Sales", archived: false, jobs: [job("s1", "Seller"), job("s2", "Old", true)] }),
];
const names = (leaving: Parameters<typeof jobMoveTargets>[1]) => jobMoveTargets(families, leaving).map((one) => one.label);

it("offers the live jobs, without the one being emptied at any of its levels", () => {
  expect(names({ jobIds: ["b1", "b2"] })).toEqual(["Data", "Seller"]);
});

it("offers no job of a family being emptied", () => {
  expect(names({ familyId: "eng" })).toEqual(["Seller"]);
});
