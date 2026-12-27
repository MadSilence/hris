"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.

import { hrisApiReviewsService } from "@/api/modules/reviews/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type {
  AnswerInput,
  AssignmentRow,
  CalibrationRow,
  CalibrationSession,
  ReviewPotential,
  SegmentDTO,
  Cycle,
  CycleWrite,
  KindWrite,
  Nomination,
  Packet,
  PeersResult,
  Writing,
} from "@/models/reviews";

// Cycles
export async function saveCycleAction(input: { id: string | null; body: CycleWrite }): Promise<ActionResult<Cycle>> {
  return runAction("saveCycleAction", () => hrisApiReviewsService.saveCycle(input.id, input.body));
}
/** "Duplicate" (dates cleared, {@code shiftMonths} null) and "Repeat" (every date moved). */
export async function duplicateCycleAction(input: { id: string; shiftMonths: number | null }): Promise<ActionResult<Cycle>> {
  return runAction("duplicateCycleAction", () => hrisApiReviewsService.duplicateCycle(input.id, input.shiftMonths));
}
export async function saveCycleAsTemplateAction(id: string): Promise<ActionResult<Cycle>> {
  return runAction("saveCycleAsTemplateAction", () => hrisApiReviewsService.saveAsTemplate(id));
}
export async function startCycleFromTemplateAction(templateId: string): Promise<ActionResult<Cycle>> {
  return runAction("startCycleFromTemplateAction", () => hrisApiReviewsService.startFromTemplate(templateId));
}
export async function deleteCycleAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteCycleAction", () => hrisApiReviewsService.deleteCycle(id));
}
export async function launchCycleAction(id: string): Promise<ActionResult<Cycle>> {
  return runAction("launchCycleAction", () => hrisApiReviewsService.launchCycle(id));
}
export async function closeCycleAction(id: string): Promise<ActionResult<Cycle>> {
  return runAction("closeCycleAction", () => hrisApiReviewsService.closeCycle(id));
}
export async function updateCycleDatesAction(input: { id: string; kinds: KindWrite[]; releaseDate: string | null; version: number }): Promise<ActionResult<Cycle>> {
  return runAction("updateCycleDatesAction", () => hrisApiReviewsService.updateDates(input.id, input.kinds, input.releaseDate, input.version));
}

// Running a cycle
export async function addPeersAction(input: { participantId: string; reviewerUserIds: string[] }): Promise<ActionResult<PeersResult>> {
  return runAction("addPeersAction", () => hrisApiReviewsService.addPeers(input.participantId, input.reviewerUserIds));
}
export async function removeParticipantAction(participantId: string): Promise<ActionResult<void>> {
  return runAction("removeParticipantAction", () => hrisApiReviewsService.removeParticipant(participantId));
}
export async function withdrawReviewAction(assignmentId: string): Promise<ActionResult<void>> {
  return runAction("withdrawReviewAction", () => hrisApiReviewsService.withdraw(assignmentId));
}
export async function reassignReviewAction(input: { assignmentId: string; reviewerUserId: string }): Promise<ActionResult<AssignmentRow>> {
  return runAction("reassignReviewAction", () => hrisApiReviewsService.reassign(input.assignmentId, input.reviewerUserId));
}
export async function nudgeReviewsAction(assignmentIds: string[]): Promise<ActionResult<void>> {
  return runAction("nudgeReviewsAction", () => hrisApiReviewsService.nudge(assignmentIds));
}

// Taking part
export async function saveReviewDraftAction(input: { id: string; answers: AnswerInput[] }): Promise<ActionResult<Writing>> {
  return runAction("saveReviewDraftAction", () => hrisApiReviewsService.saveDraft(input.id, input.answers));
}
export async function submitReviewAction(input: { id: string; answers: AnswerInput[] }): Promise<ActionResult<Writing>> {
  return runAction("submitReviewAction", () => hrisApiReviewsService.submit(input.id, input.answers));
}
export async function declineReviewAction(input: { id: string; reason: string | null }): Promise<ActionResult<void>> {
  return runAction("declineReviewAction", () => hrisApiReviewsService.decline(input.id, input.reason));
}
export async function shareReviewAction(participantId: string): Promise<ActionResult<Packet | null>> {
  return runAction("shareReviewAction", () => hrisApiReviewsService.share(participantId));
}
// Steps
export async function nominatePeersAction(input: { participantId: string; reviewerUserIds: string[] }): Promise<ActionResult<Nomination>> {
  return runAction("nominatePeersAction", () => hrisApiReviewsService.nominate(input.participantId, input.reviewerUserIds));
}
export async function approvePeersAction(input: { participantId: string; reviewerUserIds: string[] }): Promise<ActionResult<Nomination>> {
  return runAction("approvePeersAction", () => hrisApiReviewsService.approvePeers(input.participantId, input.reviewerUserIds));
}
export async function approveReviewAction(participantId: string): Promise<ActionResult<void>> {
  return runAction("approveReviewAction", () => hrisApiReviewsService.approveReview(participantId));
}
export async function sendBackReviewAction(input: { participantId: string; comment: string }): Promise<ActionResult<void>> {
  return runAction("sendBackReviewAction", () => hrisApiReviewsService.sendBackReview(input.participantId, input.comment));
}

export async function acknowledgeReviewAction(input: { participantId: string; comment: string | null }): Promise<ActionResult<Packet>> {
  return runAction("acknowledgeReviewAction", () => hrisApiReviewsService.acknowledge(input.participantId, input.comment));
}

// Calibration
export async function createCalibrationAction(input: { cycleId: string; name: string; segment: SegmentDTO }): Promise<ActionResult<CalibrationSession>> {
  return runAction("createCalibrationAction", () => hrisApiReviewsService.createCalibration(input.cycleId, input.name, input.segment));
}
export async function closeCalibrationAction(id: string): Promise<ActionResult<CalibrationSession>> {
  return runAction("closeCalibrationAction", () => hrisApiReviewsService.closeCalibration(id));
}
export async function calibrateRatingAction(input: { id: string; participantId: string; rating: number; reason: string }): Promise<ActionResult<CalibrationRow>> {
  return runAction("calibrateRatingAction", () => hrisApiReviewsService.calibrateRating(input.id, input.participantId, input.rating, input.reason));
}
export async function setPotentialAction(input: { id: string; participantId: string; potential: ReviewPotential | null }): Promise<ActionResult<CalibrationRow>> {
  return runAction("setPotentialAction", () => hrisApiReviewsService.setPotential(input.id, input.participantId, input.potential));
}
