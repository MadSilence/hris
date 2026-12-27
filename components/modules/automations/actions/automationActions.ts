"use server";

// Every export is an explicit `async function`: Next refuses anything else in a "use server" file.
// The check, the test cases and the test run are here although they write nothing — they are POSTs, because they
// carry the definition being edited.

import { hrisApiAutomationsService } from "@/api/modules/automations/services";
import { runAction, type ActionResult } from "@/lib/errors/withActionError";
import type {
  AssignmentProvenance,
  Automation,
  AutomationCheck,
  AutomationDefinition,
  AutomationRun,
  CheckAutomationRequest,
  CreateAutomationRequest,
  DraftAutomationRequest,
  LiveAssignmentCreated,
  LiveAssignmentPreview,
  LiveAssignmentRequest,
  RenameAutomationRequest,
  ReturnToRuleRequest,
  SaveAutomationRequest,
  SaveAutomationResult,
  TestCase,
  TestRun,
  TestRunRequest,
  TestSendRequest,
  TestSent,
} from "@/models/automations";

// ── an automation's life ────────────────────────────────────────────────────────────────────

export async function createAutomationAction(input: CreateAutomationRequest): Promise<ActionResult<Automation>> {
  return runAction("createAutomationAction", () => hrisApiAutomationsService.create(input));
}
export async function saveAutomationDraftAction(input: { id: string; request: DraftAutomationRequest }): Promise<ActionResult<Automation>> {
  return runAction("saveAutomationDraftAction", () => hrisApiAutomationsService.saveDraft(input.id, input.request));
}
export async function discardAutomationChangesAction(id: string): Promise<ActionResult<Automation>> {
  return runAction("discardAutomationChangesAction", () => hrisApiAutomationsService.discardChanges(id));
}
export async function renameAutomationAction(input: { id: string; request: RenameAutomationRequest }): Promise<ActionResult<Automation>> {
  return runAction("renameAutomationAction", () => hrisApiAutomationsService.rename(input.id, input.request));
}
export async function saveAutomationAction(input: { id: string; request: SaveAutomationRequest }): Promise<ActionResult<SaveAutomationResult>> {
  return runAction("saveAutomationAction", () => hrisApiAutomationsService.save(input.id, input.request));
}
export async function archiveAutomationAction(id: string): Promise<ActionResult<Automation>> {
  return runAction("archiveAutomationAction", () => hrisApiAutomationsService.archive(id));
}
export async function unarchiveAutomationAction(id: string): Promise<ActionResult<Automation>> {
  return runAction("unarchiveAutomationAction", () => hrisApiAutomationsService.unarchive(id));
}
export async function deleteAutomationAction(id: string): Promise<ActionResult<void>> {
  return runAction("deleteAutomationAction", () => hrisApiAutomationsService.delete(id));
}
export async function duplicateAutomationAction(id: string): Promise<ActionResult<Automation>> {
  return runAction("duplicateAutomationAction", () => hrisApiAutomationsService.duplicate(id));
}
export async function changeAutomationOwnerAction(input: { id: string; userId: string }): Promise<ActionResult<Automation>> {
  return runAction("changeAutomationOwnerAction", () => hrisApiAutomationsService.changeOwner(input.id, input.userId));
}
export async function takeOverAutomationAction(input: { id: string; turnOnNow: boolean }): Promise<ActionResult<Automation>> {
  return runAction("takeOverAutomationAction", () => hrisApiAutomationsService.takeOver(input.id, input.turnOnNow));
}

// ── checking and the test run ───────────────────────────────────────────────────────────────

export async function checkAutomationAction(input: CheckAutomationRequest): Promise<ActionResult<AutomationCheck>> {
  return runAction("checkAutomationAction", () => hrisApiAutomationsService.check(input));
}
export async function automationTestCasesAction(definition: AutomationDefinition): Promise<ActionResult<TestCase[]>> {
  return runAction("automationTestCasesAction", () => hrisApiAutomationsService.testCases(definition));
}
export async function automationTestRunAction(input: TestRunRequest): Promise<ActionResult<TestRun>> {
  return runAction("automationTestRunAction", () => hrisApiAutomationsService.testRun(input));
}
export async function automationTestSendAction(input: TestSendRequest): Promise<ActionResult<TestSent>> {
  return runAction("automationTestSendAction", () => hrisApiAutomationsService.testSend(input));
}
export async function deleteAutomationTestItemsAction(automationId: string | null): Promise<ActionResult<{ deleted: number }>> {
  return runAction("deleteAutomationTestItemsAction", () => hrisApiAutomationsService.deleteTestItems(automationId));
}

// ── runs ────────────────────────────────────────────────────────────────────────────────────

export async function retryAutomationRunAction(runId: string): Promise<ActionResult<AutomationRun>> {
  return runAction("retryAutomationRunAction", () => hrisApiAutomationsService.retryRun(runId));
}
export async function cancelAutomationRunAction(runId: string): Promise<ActionResult<AutomationRun>> {
  return runAction("cancelAutomationRunAction", () => hrisApiAutomationsService.cancelRun(runId));
}
export async function restoreAutomationRunAction(runId: string): Promise<ActionResult<AutomationRun>> {
  return runAction("restoreAutomationRunAction", () => hrisApiAutomationsService.restoreRun(runId));
}
export async function skipAutomationStepAction(input: { runId: string; stepId: string }): Promise<ActionResult<AutomationRun>> {
  return runAction("skipAutomationStepAction", () => hrisApiAutomationsService.skipStep(input.runId, input.stepId));
}
export async function reassignAutomationStepAction(input: { runId: string; stepId: string; userId: string }): Promise<ActionResult<AutomationRun>> {
  return runAction("reassignAutomationStepAction", () =>
    hrisApiAutomationsService.reassignStep(input.runId, input.stepId, input.userId));
}
export async function decideAutomationApprovalAction(input: { taskId: string; approve: boolean; comment?: string | null }): Promise<ActionResult<void>> {
  return runAction("decideAutomationApprovalAction", () => hrisApiAutomationsService.decideApproval(input.taskId, input.approve, input.comment));
}

// ── live assignment rules — the assignment modal's segment mode ─────────────────────────────

export async function previewLiveRuleAction(input: LiveAssignmentRequest): Promise<ActionResult<LiveAssignmentPreview>> {
  return runAction("previewLiveRuleAction", () => hrisApiAutomationsService.liveRulePreview(input));
}
export async function createLiveRuleAction(input: LiveAssignmentRequest): Promise<ActionResult<LiveAssignmentCreated>> {
  return runAction("createLiveRuleAction", () => hrisApiAutomationsService.liveRuleCreate(input));
}
export async function returnToRuleAction(input: ReturnToRuleRequest): Promise<ActionResult<AssignmentProvenance[]>> {
  return runAction("returnToRuleAction", () => hrisApiAutomationsService.returnToRule(input));
}
