/**
 * The lists the web app keeps of the backend's own: a value missing here is drawn as nothing or refused, one missing
 * there can never come. Read from the backend's sources, so it is skipped, by name, where the backend is not checked out
 * beside this repository.
 */
import fs from "fs";
import path from "path";

import { HELD_ACTION_KINDS } from "@/api/modules/heldActions/dto/HeldActionDTO";
import { TimeOffBalanceTransactionType } from "@/api/modules/timeOff/employeeTimeOffBalances/dto/TimeOffBalanceTransactionType";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeIcon";
import { TimeOffPolicyStatus } from "@/api/modules/timeOff/timeOffPolicies/dto/TimeOffPolicyStatus";
import { TimeOffPolicyApproverType } from "@/api/modules/timeOff/timeOffPolicyApprovalSettings/dto/TimeOffPolicyApproverType";
import { TimeOffDayPart } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffDayPart";
import type { TimeOffCancellationCause } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestDTO";
import { TimeOffRequestStatus } from "@/api/modules/timeOff/timeOffRequests/dto/TimeOffRequestStatus";
import { SINGLE_VALUED } from "@/components/audience/assignment/provenance/ProvenanceMarker";
import { LEDGER_REASONS } from "@/components/modules/timeOff/lib/ledgerReasons";
import type { CelebrationKind } from "@/models/home";
import type { NotificationOutcome } from "@/models/notifications/Notification";
import { HOLIDAY_CALENDAR_ICONS, type HolidayGivenBy, type HolidayWay } from "@/models/publicHolidays/holidayCalendars";
import notifications from "@/messages/en/notifications.json";
import { REPORT_RELATIVE_DATES } from "@/api/modules/reports/dto";
import { SEARCH_KINDS } from "@/models/search";

const BACKEND = path.resolve(__dirname, "../../hris-api/src/main/java/com/example");
const TYPES = path.join(BACKEND, "features/notifications/catalog/types");
const withBackend = fs.existsSync(BACKEND) ? describe : describe.skip;

const source = (file: string) =>
  fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").replace(/"[^"]*"/g, '""');

/** The constants of a Java enum: the names before its first `;`, without their arguments. */
const constantsOf = (file: string): string[] => {
  const body = source(file).split(/\benum \w+[^{]*\{/)[1];
  const names = body.replace(/\([^()]*\)/g, "").split(/[;}]/)[0];
  return names.match(/\b[A-Z][A-Z0-9_]*\b/g) ?? [];
};

/** A union has no values at run time: the compiler holds these keys to it. */
const keys = <T extends string>(all: Record<T, true>): string[] => Object.keys(all);

const LISTS: [enumFile: string, web: readonly string[]][] = [
  ["entities/undo/HeldActionKind", HELD_ACTION_KINDS],
  ["entities/timeOff/TimeOffRequestStatus", Object.values(TimeOffRequestStatus)],
  ["entities/timeOff/TimeOffPolicyStatus", Object.values(TimeOffPolicyStatus)],
  ["entities/timeOff/TimeOffDayPart", Object.values(TimeOffDayPart)],
  ["entities/timeOff/TimeOffPolicyApproverType", Object.values(TimeOffPolicyApproverType)],
  ["entities/timeOff/LeaveTypeIcon", Object.values(LeaveTypeIcon)],
  ["entities/timeOff/LeaveTypeCategory", Object.values(LeaveTypeCategory)],
  ["entities/timeOff/TimeOffBalanceTransactionType", Object.values(TimeOffBalanceTransactionType)],
  [
    "entities/timeOff/TimeOffCancellationCause",
    keys<TimeOffCancellationCause>({
      EMPLOYMENT_ENDED: true,
      ASSIGNMENT_ENDED: true,
      POLICY_ARCHIVED: true,
      LEAVE_TYPE_ARCHIVED: true,
      NOTHING_LEFT: true,
      TAKEN_OVER: true,
    }),
  ],
  ["features/search/dto/SearchKind", SEARCH_KINDS],
  ["entities/publicHolidays/HolidayWay", keys<HolidayWay>({ EVERYONE: true, BY_OFFICE: true, BY_COUNTRY: true, MIX: true })],
  [
    "entities/publicHolidays/HolidayGivenBy",
    keys<HolidayGivenBy>({ COMPANY: true, OFFICE: true, TEAM: true, COUNTRY: true, EMPLOYMENT_TYPE: true }),
  ],
  ["entities/publicHolidays/HolidayCalendarIcon", HOLIDAY_CALENDAR_ICONS],
  ["features/home/dto/CelebrationKind", keys<CelebrationKind>({ BIRTHDAY: true, ANNIVERSARY: true, NEW_JOINER: true })],
  [
    "entities/notifications/NotificationOutcome",
    keys<NotificationOutcome>({ APPROVED: true, DECLINED: true, SIGNED: true, AGREED: true, DONE: true, CLOSED: true }),
  ],
  ["features/notifications/catalog/NotificationCategory", Object.keys(notifications.categories)],
];

withBackend("the web's lists are the backend's (needs hris-api beside hris)", () => {
  it.each(LISTS)("%s", (enumFile, web) => {
    expect([...web].sort()).toEqual(constantsOf(path.join(BACKEND, `${enumFile}.java`)).sort());
  });

  it("what a person has at most one of", () => {
    const enumSource = source(path.join(BACKEND, "entities/assignment/AssignableType.java"));
    const single = [...enumSource.matchAll(/\b([A-Z_]+)\([^()]*,\s*true\)/g)].map((m) => m[1]);
    expect(single).not.toHaveLength(0);
    expect([...SINGLE_VALUED].sort()).toEqual(single.sort());
  });

  it("the dates a report keeps meaning", () => {
    const [, body] = source(path.join(BACKEND, "features/reports/model/ReportDefinition.java")).split(/\benum Relative \{/);
    expect([...REPORT_RELATIVE_DATES].sort()).toEqual((body.split("}")[0].match(/[A-Z_]+/g) ?? []).sort());
  });

  it("the reasons a balance's history can put into words", () => {
    const file = path.join(BACKEND, "features/timeOff/timeOffPolicy/services/BalanceLedgerReasons.java");
    const written = [...source(file).matchAll(/public static final String (\w+)/g)].map((m) => m[1]);
    // Leave of an archived type is let go only while it waits, before it is charged: it writes no line.
    const causes = constantsOf(path.join(BACKEND, "entities/timeOff/TimeOffCancellationCause.java")).filter(
      (cause) => cause !== "LEAVE_TYPE_ARCHIVED",
    );
    // Leave is cut at a day only when the person, the assignment or the policy ends.
    const cuts = ["EMPLOYMENT_ENDED", "ASSIGNMENT_ENDED", "POLICY_ARCHIVED"].flatMap((cause) => [
      `${cause}_DATES_REVERSED`,
      `${cause}_DAYS_CHARGED`,
    ]);
    expect([...LEDGER_REASONS].sort()).toEqual([...written, ...causes, ...cuts].sort());
  });

  it("the notifications the inbox can put into words", () => {
    const sent = fs
      .readdirSync(TYPES)
      .filter((file) => file.endsWith("NotificationType.java"))
      .flatMap((file) => constantsOf(path.join(TYPES, file)));
    const cases = (file: string) => [
      ...new Set([...fs.readFileSync(path.resolve(__dirname, "../components/modules/notifications", file), "utf8").matchAll(/^    case "([A-Z0-9_]+)":/gm)].map((m) => m[1])),
    ];

    expect(sent.length).toBeGreaterThan(0);
    expect(cases("components/notificationPresenter.tsx").sort()).toEqual([...sent].sort());
    // The inbox has a sentence of its own for some of them only, and falls back to the presenter's title.
    expect(cases("inbox/updateWords.tsx").filter((type) => !sent.includes(type))).toEqual([]);
  });
});
