import { hrisJobsClient } from "@/api/modules/jobs/clients";
import { jobsService } from "./jobsService";

jest.mock("@/api/modules/jobs/clients", () => ({ hrisJobsClient: { listJobs: jest.fn() } }));

it("names a position with its level, so a role open at several is not one name repeated", async () => {
  jest.mocked(hrisJobsClient.listJobs).mockResolvedValue([
    { id: "1", name: "Backend Engineer", familyName: "Engineering", archived: false, level: { id: "l2", name: "Mid" } },
    { id: "2", name: "Office Manager", familyName: null, archived: true, level: null },
  ] as Awaited<ReturnType<typeof hrisJobsClient.listJobs>>);
  expect(await jobsService.listJobs()).toEqual([
    { id: "1", name: "Backend Engineer, Mid", familyName: "Engineering", archived: false },
    { id: "2", name: "Office Manager", familyName: null, archived: true },
  ]);
});
