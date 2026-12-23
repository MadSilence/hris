const getUser = jest.fn();
const getTerminationImpact = jest.fn();
const handOver = jest.fn();
jest.mock("@/api/modules/users/services/hrisUsersService", () => ({
  hrisApiUsersService: {
    getUser: (...a: unknown[]) => getUser(...a),
    getTerminationImpact: (...a: unknown[]) => getTerminationImpact(...a),
    handOver: (...a: unknown[]) => handOver(...a),
  },
}));

import { getPersonDuties } from "../../operations/read/getPersonDuties";
import { summaryInEnglish } from "../english";
import { handOverKind } from "./handOver";

const ref = (id: string) => ({ id, name: `Name ${id}` });
const decisions = {
  requests: [{ requestId: "r1", requester: ref("x"), startDate: "2027-01-04", endDate: "2027-01-05", status: "PENDING" }],
  tasks: [{ taskId: "t1", title: "Order a laptop", subject: ref("y"), defaultAssignee: null }],
  policies: [
    { policyId: "p1", policyName: "Annual", approvalOrder: 1 },
    { policyId: "p1", policyName: "Annual", approvalOrder: 2 },
  ],
  processes: [],
};

beforeEach(() => {
  jest.clearAllMocks();
  getUser.mockImplementation(async (id: string) => ({ id, firstName: id === "ann" ? "Ann" : "Ben", lastName: "Lee" }));
  getTerminationImpact.mockResolvedValue({ directReportsToReassign: 3, decisions });
});

describe("handing a person's work over", () => {
  it("reads what depends on them, a policy once", async () => {
    expect(await getPersonDuties.handler({ personId: "ann" })).toMatchObject({
      directReports: 3,
      tasks: { items: [{ title: "Order a laptop", about: "Name y" }] },
      approverInPolicies: { items: ["Annual"] },
      processes: { items: [] },
    });
  });

  it("shows each kind that has something, and applies what the card said", async () => {
    const preview = await handOverKind.preview({ personId: "ann", toPersonId: "ben" });
    expect(preview.blocked).toBeUndefined();
    expect(preview.changes).toHaveLength(3);
    const said = JSON.stringify(summaryInEnglish(preview));
    expect(said).toContain("Give what Ann Lee looks after to Ben Lee");
    expect(said).toContain("Approvals in 1 time off policy");

    await handOverKind.apply({ personId: "ann", toPersonId: "ben", what: ["TASKS"] });
    expect(handOver).toHaveBeenCalledWith("ann", "ben", ["TASKS"]);
  });

  it("offers nothing when there is nothing of that kind, or the same person takes it", async () => {
    expect((await handOverKind.preview({ personId: "ann", toPersonId: "ben", what: ["PROCESSES"] })).blocked).toBeTruthy();
    expect((await handOverKind.preview({ personId: "ann", toPersonId: "ann" })).blocked).toBeTruthy();
  });
});
