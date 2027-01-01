"use client";

import * as React from "react";
import { notFound, useRouter, useSearchParams } from "next/navigation";
import { NotFoundError } from "@/components/clients/exceptions";
import { useCanAccess } from "@/components/auth/useAccess";
import { useAppFrame } from "@/components/layout/AppFrame";
import type { AutomationEditorProps } from "@/components/modules/automations/contracts";
import { useAutomation, useAutomationCatalog, useAutomationTemplates } from "@/components/modules/automations/hooks";
import { emptyDefinition } from "@/components/modules/automations/model/tree";
import type { Automation, AutomationTemplate } from "@/models/automations";
import { AutomationEditor, type AutomationEditorInitial } from "./AutomationEditor";
import { EditorLoadError, EditorLoading } from "./frame/EditorStates";
import type { EditorDraft } from "./state/editorLogic";

const blank = (): EditorDraft => ({ name: "", description: "", icon: null, definition: emptyDefinition() });

const fromAutomation = (a: Automation): EditorDraft => ({
  name: a.name,
  description: a.description ?? "",
  icon: a.icon,
  definition: a.definition ?? emptyDefinition(),
});

/** What the editor starts from: the automation as loaded, or a new one — from a template, for noddo AI, or empty. */
export const initialFor = ({
  automation,
  template,
  aiPrompt,
  focusStepId,
  focusRunId,
  turnOnOnLoad,
  editOnLoad = false,
  fromChat = null,
}: {
  automation: Automation | null;
  template: AutomationTemplate | null;
  aiPrompt: string | null;
  focusStepId: string | null;
  focusRunId: string | null;
  turnOnOnLoad: boolean;
  /** Edit from the list's menu (`?edit=1`) and "Fix the step" open in fields, not in read mode. */
  editOnLoad?: boolean;
  /** The chat a draft card was opened from (`?chat=`): the editor opens on noddo AI, going on with it. */
  fromChat?: string | null;
}): AutomationEditorInitial => {
  if (automation) {
    const loaded = fromAutomation(automation);
    // A live one's changes kept from an earlier visit open where they were left, in fields.
    const pending = automation.pendingDefinition ?? null;
    const draft = pending ? { ...loaded, definition: pending } : loaded;
    return {
      automation,
      draft,
      baseline: loaded,
      persisted: draft,
      tool: focusRunId ? "runs" : fromChat ? "ai" : null,
      selectedStepId: focusStepId,
      runId: focusRunId,
      aiPrompt: null,
      turnOnOnLoad,
      editOnLoad: editOnLoad || Boolean(focusStepId) || Boolean(pending),
      fromChat,
    };
  }
  // Nothing is saved until it is changed: a template opened and closed untouched leaves no draft behind.
  const draft: EditorDraft = template
    ? { name: template.name, description: template.description ?? "", icon: null, definition: template.definition }
    : blank();
  return {
    automation: null,
    draft,
    baseline: draft,
    persisted: draft,
    tool: aiPrompt ? "ai" : draft.definition.trigger ? null : "trigger",
    selectedStepId: null,
    runId: null,
    aiPrompt,
    turnOnOnLoad: false,
    editOnLoad: false,
  };
};

/**
 * The editor page (`/automations/<id>`, `/automations/new`): an automation by id, or a new one from a template, a
 * prompt for noddo AI, or nothing. Folds the app sidebar while it is open (AppFrame `canvas`). `?turnOn=1` opens the
 * turn-on flow on load.
 */
export const AutomationEditorContainer: React.FC<AutomationEditorProps> = ({
  automationId = null,
  templateKey = null,
  aiPrompt = null,
  focusStepId = null,
  focusRunId = null,
}) => {
  useAppFrame("canvas");
  const router = useRouter();
  const searchParams = useSearchParams();
  const turnOnOnLoad = searchParams?.get("turnOn") === "1";
  const editOnLoad = searchParams?.get("edit") === "1";
  const fromChat = searchParams?.get("chat") ?? null;
  const canManage = useCanAccess("SETTINGS.AUTOMATIONS", "MANAGE");

  const automationQuery = useAutomation(automationId);
  const catalogQuery = useAutomationCatalog();
  const templatesQuery = useAutomationTemplates(!automationId && Boolean(templateKey));

  const loading =
    catalogQuery.isLoading || (automationId ? automationQuery.isLoading : false) || (!automationId && templateKey ? templatesQuery.isLoading : false);
  const error = catalogQuery.error ?? (automationId ? automationQuery.error : null);
  const back = () => router.push("/automations");

  if (automationId && automationQuery.error instanceof NotFoundError) notFound();
  if (loading) return <EditorLoading onClose={back} />;
  if (error || !catalogQuery.data || (automationId && !automationQuery.data)) {
    return (
      <EditorLoadError
        onRetry={() => {
          void catalogQuery.refetch();
          if (automationId) void automationQuery.refetch();
        }}
        onBack={back}
      />
    );
  }

  const fromTemplate = !automationId && Boolean(templateKey);
  if (fromTemplate && !templatesQuery.data) {
    return <EditorLoadError what="template" onRetry={() => void templatesQuery.refetch()} onBack={back} />;
  }
  const template = fromTemplate ? templatesQuery.data?.find((x) => x.key === templateKey) ?? null : null;
  if (fromTemplate && !template) return <EditorLoadError what="templateGone" onBack={back} />;
  const initial = initialFor({
    automation: automationQuery.data ?? null,
    template,
    aiPrompt,
    focusStepId,
    focusRunId,
    turnOnOnLoad,
    editOnLoad,
    fromChat,
  });

  // Keyed by what it opened: a different automation is a different editor, never a carried-over draft.
  return (
    <AutomationEditor
      key={automationId ?? `new:${templateKey ?? ""}`}
      initial={initial}
      catalog={catalogQuery.data}
      canManage={canManage}
    />
  );
};
