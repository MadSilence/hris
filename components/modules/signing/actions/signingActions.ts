"use server";

import { ActionStatus } from "@/components/models/ActionStatus";
import { hrisApiSigningService } from "@/api/modules/signing/services";
import type { DrawingLink, FillIn, FillInProblem, FillInValues, SignatureSubmission, SigningParty } from "@/api/modules/signing/dto";
import { ApiError } from "@/components/clients/exceptions";
import { errorCodes } from "@/lib/errors/codes";
import { toActionError, type ActionResult } from "@/lib/errors/withActionError";

/** An answer that also says which of the signer's details are wrong. */
export type FillInsResult<T> = ActionResult<T> & { fillInProblems?: FillInProblem[] };

/** The refusal names the wrong places as JSON in its first parameter; anything unreadable is a plain refusal. */
const fillInProblems = (error: unknown): FillInProblem[] | undefined => {
  if (!(error instanceof ApiError) || error.code !== errorCodes.document.ENVELOPE_FILL_INS_INVALID) return undefined;
  try {
    const problems: unknown = JSON.parse(error.params?.[0] ?? "[]");
    return Array.isArray(problems) ? (problems as FillInProblem[]).map(({ id, problem }) => ({ id, problem })) : undefined;
  } catch {
    return undefined;
  }
};

/**
 * The signer's mutations, for each of the three signers: a person in the company, a guest
 * by their link, a new joiner by their link page. Java decides every one of them; nothing is checked here.
 */

/** A 6-digit code to the signer's email; bound to this browser. */
export async function sendSigningCodeAction(party: SigningParty, browserToken: string): Promise<ActionResult<void>> {
  try {
    if (party.kind === "member") await hrisApiSigningService.sendCode(party.envelopeId, browserToken);
    else if (party.kind === "guest") await hrisApiSigningService.guestCode(party.token, browserToken);
    else await hrisApiSigningService.joinerCode(party.token, party.taskId, browserToken);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "sendSigningCodeAction");
  }
}

/** The code checked on its own, on the code step; a wrong one counts one of its five tries. */
export async function checkSigningCodeAction(party: SigningParty, code: string, browserToken: string): Promise<ActionResult<void>> {
  try {
    if (party.kind === "member") await hrisApiSigningService.checkCode(party.envelopeId, code, browserToken);
    else if (party.kind === "guest") await hrisApiSigningService.guestCheckCode(party.token, code, browserToken);
    else await hrisApiSigningService.joinerCheckCode(party.token, party.taskId, code, browserToken);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "checkSigningCodeAction");
  }
}

/** The details the document needs from its signer, checked before the code is asked for. */
export async function checkFillInsAction(party: SigningParty, values: FillInValues): Promise<FillInsResult<FillIn[]>> {
  try {
    const data =
      party.kind === "member"
        ? await hrisApiSigningService.checkFillIns(party.envelopeId, values)
        : party.kind === "guest"
          ? await hrisApiSigningService.guestCheckFillIns(party.token, values)
          : await hrisApiSigningService.joinerCheckFillIns(party.token, party.taskId, values);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return { ...(await toActionError(error, "checkFillInsAction")), fillInProblems: fillInProblems(error) };
  }
}

/** Signs with the code, the name and the drawing when drawn; `completed` says whether this was the last signature. */
export async function signAction(party: SigningParty, body: SignatureSubmission): Promise<FillInsResult<{ completed: boolean }>> {
  try {
    const after =
      party.kind === "member"
        ? await hrisApiSigningService.sign(party.envelopeId, body)
        : party.kind === "guest"
          ? await hrisApiSigningService.guestSign(party.token, body)
          : await hrisApiSigningService.joinerSign(party.token, party.taskId, body);
    const status = (after as { status?: string } | null | undefined)?.status;
    return { status: ActionStatus.SUCCESS, data: { completed: status === "COMPLETED" } };
  } catch (error) {
    return { ...(await toActionError(error, "signAction")), fillInProblems: fillInProblems(error) };
  }
}

/** Decline with a comment; a joiner declines through their HR, not here. */
export async function declineSigningAction(party: SigningParty, reason: string): Promise<ActionResult<void>> {
  try {
    if (party.kind === "member") await hrisApiSigningService.decline(party.envelopeId, reason);
    else if (party.kind === "guest") await hrisApiSigningService.guestDecline(party.token, reason);
    else throw new Error("A joiner cannot decline from their link page");
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "declineSigningAction");
  }
}

/** A one-time link to draw on the phone; a new one ends the last. */
export async function drawingLinkAction(party: SigningParty): Promise<ActionResult<DrawingLink>> {
  try {
    const data =
      party.kind === "member"
        ? await hrisApiSigningService.drawingLink(party.envelopeId)
        : party.kind === "guest"
          ? await hrisApiSigningService.guestDrawingLink(party.token)
          : await hrisApiSigningService.joinerDrawingLink(party.token, party.taskId);
    return { status: ActionStatus.SUCCESS, data };
  } catch (error) {
    return toActionError(error, "drawingLinkAction");
  }
}

/** The phone sends its drawing; the link is spent. */
export async function uploadPhoneDrawingAction(token: string, drawing: string): Promise<ActionResult<void>> {
  try {
    await hrisApiSigningService.drawUpload(token, drawing);
    return { status: ActionStatus.SUCCESS };
  } catch (error) {
    return toActionError(error, "uploadPhoneDrawingAction");
  }
}
