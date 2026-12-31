import { render } from "@testing-library/react";
import { createTranslator } from "use-intl/core";
import messages from "@/messages/en/notifications.json";
import type { Notification } from "@/models/notifications";
import type { NotificationsTranslator } from "@/components/modules/notifications/components/notificationPresenter";
import { updateWords } from "./updateWords";

const t = createTranslator({ locale: "en", messages: { notifications: messages }, namespace: "notifications" }) as unknown as NotificationsTranslator;
const line = (type: string, params: Record<string, unknown>, over: Partial<Notification> = {}) => {
  const words = updateWords(
    { id: "n", type, category: "SYSTEM", params, targetType: null, targetId: null, sourceType: null, sourceId: null, createdAt: "2026-12-30T10:00:00Z", outcome: null, ...over },
    t,
    "en",
  );
  const { container } = render(<>{words.title}</>);
  return { title: container.textContent, bold: container.querySelector("b")?.textContent, detail: words.detail };
};

describe("an update as one line", () => {
  it.each([
    ["TIMEOFF_REQUEST_APPROVED", { actorName: "Priya Shah" }, "Priya Shah approved your time off", "Priya Shah"],
    ["HUB_POST_PUBLISHED", { authorName: "Ann Lee", postTitle: "New office" }, "Ann Lee posted in Company news", "Ann Lee"],
    ["MANAGER_CHANGED", { managerName: "Ann Lee" }, "Ann Lee is now your manager", "Ann Lee"],
    ["DOCUMENT_SIGNATURE_COMPLETED", { title: "NDA", signerCount: 2 }, "Everyone signed NDA", "Everyone signed"],
    ["REVIEW_SHARED", { cycleName: "2026" }, "A review was shared with you", "A review"],
    ["AUTOMATION_RULE_PAUSED", { ruleName: "New hire", reason: "OWNER_LEFT" }, "New hire flow was paused", "New hire"],
    ["PROFILE_FINISHED", {}, "You finished your profile", "You finished your profile"],
  ])("%s", (type, params, title, bold) => {
    expect(line(type, params)).toMatchObject({ title, bold });
  });

  it("says the days that expire in one sentence, one and many", () => {
    const expiring = (amount: number) => line("TIMEOFF_CARRYOVER_EXPIRING", { amount, unit: "DAYS", policyName: "Vacation", expiresOn: "2027-01-31" });
    expect(expiring(3).title).toBe("3 days of Vacation expire soon");
    expect(expiring(1).title).toBe("1 day of Vacation expires soon");
    expect(expiring(3).detail).toMatch(/^Use them by /);
  });

  it("falls back to the notification's own title where a name is missing, on one line", () => {
    const words = line("MANAGER_CHANGED", {});
    expect(words.title).not.toBe("");
    expect(words.detail).not.toContain("\n");
  });

  it("takes the mark off a test's title: the tag says it", () => {
    expect(line("TASK_ASSIGNED", { taskTitle: "Order a laptop", testItemId: "t" }).title).not.toContain("[Test]");
  });
});
