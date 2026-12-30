import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import type { AgreementRow } from "@/models/hub";
import type { Task } from "@/models/lifecycle";
import type { AskedDetail, ProfileChangeCard } from "@/models/profileChanges";
import type { TimeOffRequest } from "@/models/timeOff";

/** A reminder to log hours whose days still have none: the days left, oldest first. */
export type WaitingHours = {
  reminderId: string;
  remindedOn: string;
  days: string[];
};

/**
 * What waits on the signed-in person — one list, `GET /me/actions`. Home's *Waiting on you*, a profile's bar and the inbox's *Needs action* read it, so their
 * counts agree. `count` is everything in the lists.
 */
export type WaitingOnMe = {
  requests: TimeOffRequest[];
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
  count: number;
};
