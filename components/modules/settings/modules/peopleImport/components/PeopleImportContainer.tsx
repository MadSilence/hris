"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AccessDenied } from "@/components/auth/AccessDenied";
import { ForbiddenError } from "@/components/clients/exceptions";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SettingsSheetSkeleton } from "@/components/ui/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import {
  isUnderWay,
  useCheckPeopleImports,
  useDiscardPeopleImports,
  useImportBatch,
  useImportFiles,
  useImportKinds,
  useUnfinishedPeopleImport,
} from "../hooks";
import { MAX_FILE_MB } from "../hooks/useImportFiles";
import { DoneView } from "./DoneView";
import { FoundView } from "./FoundView";
import { isOver, needsMatching } from "./importKinds";
import { LookView } from "./LookView";
import { MatchColumns } from "./MatchColumns";
import { PoliciesView } from "./PoliciesView";
import { ProgressView } from "./ProgressView";
import { ReadingView } from "./ReadingView";
import { RowsView } from "./RowsView";
import { StartView } from "./StartView";

/** Opened from what was found; the step itself is the files' own status, so a reload lands where things are. */
type Opened = { what: "look" | "fix" | "columns"; id: string } | { what: "policies" } | null;

/** Bringing a company in from files: drop them, see what was found, fix it, bring it in. */
export const PeopleImportContainer: React.FC = () => {
  const t = useTranslations("peopleImport");
  const [batchId, setBatchId] = React.useState<string | null>(null);
  // The last import stays on the server; "Bring in more" and "Start over" go past it.
  const [fresh, setFresh] = React.useState(false);
  const [opened, setOpened] = React.useState<Opened>(null);
  const [startingOver, setStartingOver] = React.useState(false);
  const batch = useImportBatch(batchId);
  const kinds = useImportKinds();
  const unfinished = useUnfinishedPeopleImport();
  const check = useCheckPeopleImports();
  const discard = useDiscardPeopleImports();
  const upload = useImportFiles(t("reading.tooLarge", { maxMb: MAX_FILE_MB }), (ready) => {
    setOpened(null);
    setFresh(false);
    setBatchId(ready);
  }, discard.mutate);

  const files = batch.data ?? [];
  const id = files[0]?.batchId ?? null;
  const editable = files.length > 0 && !files.some(isUnderWay) && !files.some(isOver);
  const unmatched = editable ? files.find(needsMatching) : undefined;
  const unchecked = editable && !unmatched && files.some((file) => file.checkedAt === null);

  // Files just read, or left before their first check. Once a batch: a refusal must not ask again and again.
  const asked = React.useRef<string | null>(null);
  const checkBatch = check.mutate;
  React.useEffect(() => {
    if (!unchecked || !id || asked.current === id) return;
    asked.current = id;
    checkBatch(id, { onError: showError });
  }, [unchecked, id, checkBatch]);

  const close = () => setOpened(null);
  const startOver = () => setStartingOver(true);

  if (batch.isLoading || kinds.isLoading) return <SettingsSheetSkeleton sections={[2, 3]} />;
  const error = batch.error ?? kinds.error;
  // Somebody with none of the import rights: trying again would not change that.
  if (error instanceof ForbiddenError) return <AccessDenied />;
  if (error) {
    return <ErrorState error={error} onRetry={() => void Promise.all([batch.refetch(), kinds.refetch()])} />;
  }

  const atStart = fresh || files.length === 0 || files.every((file) => file.status === "DISCARDED");

  if (upload.files.length > 0) return <ReadingView upload={upload} kinds={kinds.data ?? []} />;
  if (atStart) {
    return (
      <StartView
        kinds={kinds.data ?? []}
        unfinished={unfinished.data ?? null}
        onContinue={(left) => {
          setFresh(false);
          setBatchId(left);
        }}
        onFiles={upload.drop}
      />
    );
  }
  if (files.some(isUnderWay)) return <ProgressView files={files} />;
  if (files.some(isOver)) {
    return (
      <DoneView
        files={files}
        onMore={() => setFresh(true)}
      />
    );
  }

  const file = opened && "id" in opened ? files.find((one) => one.id === opened.id) : undefined;
  const balances = files.find((one) => one.kind === "LEAVE_BALANCES");
  const people = files.find((one) => one.kind === "PEOPLE_CREATE") ?? null;

  const view = () => {
    if (unmatched) return <MatchColumns key={unmatched.id} anImport={unmatched} onStartOver={startOver} onDone={close} />;
    if (file && opened?.what === "columns") return <MatchColumns key={file.id} anImport={file} onBack={close} onStartOver={startOver} onDone={close} />;
    if (opened?.what === "policies" && balances) return <PoliciesView file={balances} onBack={close} onDone={close} />;
    if (file && opened) {
      const onColumns = () => setOpened({ what: "columns", id: file.id });
      return opened.what === "fix" || file.kind === "PEOPLE_CREATE" ? (
        <RowsView key={file.id} file={file} fixing={opened.what === "fix"} onBack={close} onStartOver={startOver} onColumns={onColumns} />
      ) : (
        <LookView key={file.id} file={file} people={people} onBack={close} onColumns={onColumns} />
      );
    }
    return (
      <FoundView
        files={files}
        checking={check.isPending}
        onLook={(one) => setOpened({ what: "look", id: one.id })}
        onFix={(one) => setOpened({ what: "fix", id: one.id })}
        onPolicies={() => setOpened({ what: "policies" })}
        onStartOver={startOver}
      />
    );
  };

  return (
    <>
      {view()}
      <ConfirmActionModal
        isOpen={startingOver}
        title={t("startOver.title")}
        description={t("startOver.about")}
        confirmLabel={t("found.startOver")}
        onCancelAction={() => setStartingOver(false)}
        onRunAction={async () => {
          try {
            await discard.mutateAsync(id as string);
          } catch (refused) {
            return messageForError(refused);
          }
          setFresh(true);
          setStartingOver(false);
          setOpened(null);
          setBatchId(null);
          return null;
        }}
      />
    </>
  );
};
