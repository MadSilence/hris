import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import type { AgreementRow } from "@/models/hub";
import type { Task } from "@/models/lifecycle";
import type { AskedDetail, ProfileChangeCard } from "@/models/profileChanges";
import type { TimeOffRequest } from "@/models/timeOff";
import type { TimeOffDecisionContext } from "@/models/timeOff";

/** A reminder to log hours whose days still have none: the days left, oldest first. */
export type WaitingHours = {
  reminderId: string;
  remindedOn: string;
  days: string[];
};

/** A request's row: who asks, what they have, and who decides after the reader (null when nobody has to). */
export type WaitingRequestRow = {
  requestId: string;
  person: { id: string; name: string | null; avatarUrl?: string | null } | null;
  firstName: string | null;
  policyName: string | null;
  balance: TimeOffDecisionContext["balance"];
  againstPolicy: boolean;
  shortBalance: boolean;
  decidesNext: string | null;
};

/** One flow's test: `refIds` are the test tasks and documents; `automationId` is null for a flow not saved yet; `leaving` ones can still be undone. */
export type TestRunItems = { automationId: string | null; flowName: string | null; count: number; refIds: string[]; leaving: boolean };

/**
 * What waits on the signed-in person — one list, `GET /me/actions`, that Home, the inbox and a profile's bar read, so
 * their counts agree. `count` is everything in the lists, and the number beside Inbox in the sidebar.
 */
/** One sending somebody was left out of; `total` counts them too. */
export type UndeliveredDocument = { sendingId: string; title: string; skipped: number; total: number; sentAt: string };

export type WaitingOnMe = {
  requests: TimeOffRequest[];
  /** What a row says beside each of `requests`. */
  requestRows?: WaitingRequestRow[];
  /** What somebody waits on; a plain task stands in Tasks alone. */
  tasks: Task[];
  agreements: AgreementRow[];
  /** Documents to sign that no task stands for — sent from a profile, not from a process or an automation. */
  envelopes: EnvelopeDTO[];
  /** The latest reminder to log hours while any of its days is still empty. */
  hours?: WaitingHours | null;
  /** The reader's own fields still blank: one "Finish your profile" card while above zero; never while acting as them. */
  profileFields?: AskedDetail[];
  /** Colleagues' changes of their own profiles that wait for the reader to approve. */
  profileChanges?: ProfileChangeCard[];
  /** Documents the reader sent to many that somebody did not get. */
  undelivered?: UndeliveredDocument[];
  /** The flow that asks for an approval, by its task. */
  taskFlows?: Record<string, string>;
  /** What the reader's own test runs of flows sent them and is still here. */
  testRuns?: TestRunItems[];
  count: number;
};
