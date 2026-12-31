"use client";

import { givenName } from "@/models/user/personName";
import { ErrorState } from "@/components/feedback/ErrorState";
import * as React from "react";
import { ZIP_FILES, zipDownload } from "@/components/modules/documents/zipDownload";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { ViewLabel } from "@/components/modules/documents/components/DocumentPieces";
import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import { latestByDocument, useEnvelopesForPerson } from "@/components/modules/signing/hooks/useSigning";
import { RequestBoxes, isDocumentRequest } from "@/components/modules/documents/components/RequestBox";
import { useMyTasks } from "@/components/modules/lifecycle/hooks/useLifecycleQueries";
import type { DocumentDTO, DocumentFolderDTO } from "@/api/modules/documents/dto";
import { PersonalDocumentsBreadcrumbs } from "../PersonalDocumentsBreadcrumbs/PersonalDocumentsBreadcrumbs";
import { PersonalDocumentsToolbar } from "../PersonalDocumentsToolbar/PersonalDocumentsToolbar";
import { PersonalDocumentsFoldersSection } from "../PersonalDocumentsFoldersSection/PersonalDocumentsFoldersSection";
import { PersonalDocumentsFilesTable } from "../PersonalDocumentsFilesTable/PersonalDocumentsFilesTable";
import { PersonalDocumentsSkeleton } from "../PersonalDocumentsSkeleton/PersonalDocumentsSkeleton";
import { documentService } from "../../services/documentService/documentService";
import { useDocumentRights } from "@/components/modules/personalDocuments/hooks/useDocumentRights";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import {
  usePersonalDocuments,
} from "@/components/modules/personalDocuments/hooks/document/usePersonalDocuments";

import {
  UploadDocumentModal,
} from "@/components/modules/personalDocuments/components/modals/UploadDocumentModal";
import {
  MoveDocumentModal,
} from "@/components/modules/personalDocuments/components/modals/MoveDocumentModal";
import {
  useDocumentCategories,
} from "@/components/modules/personalDocuments/hooks/useDocumentCategories";
import {
  PersonalDocumentsTrash,
  useDocumentTrash,
} from "@/components/modules/personalDocuments/components/PersonalDocumentsTrash";
import { Button } from "@/components/desact/button";
import { Delete02Icon, File02Icon, FolderAddIcon, FolderTransferIcon, HourglassIcon, StarIcon, Upload01Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { usePublishedTemplates } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { SelectionBar } from "@/components/ui/SelectionBar";
import { Icon } from "@/components/desact/icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ColumnPicker } from "@/components/ui/ColumnPicker";
import { useHiddenColumns } from "@/components/hooks/useHiddenColumns";
import { DOCUMENT_COLUMNS, DOCUMENT_COLUMNS_HIDDEN_BY_DEFAULT } from "../PersonalDocumentsFilesTable/PersonalDocumentsFilesTable";
import type { DocumentsView } from "../../hooks/document/usePersonalDocuments/usePersonalDocuments";
import { FileWindows, type FileWindow } from "./FileWindows";
import { FolderWindows, type FolderWindow } from "./FolderWindows";
import { useFileActions } from "./useFileActions";
import { useRefreshDocuments } from "../../hooks/useRefreshDocuments";
import { useUploadEach } from "../../hooks/document/useUploadEach";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { useUser } from "@/components/hooks/useUser/useUser";

type PersonalDocumentsContainerProps = {
  userId: string;
};

/** The document is drawn by the editor's own code, which a tab of files has no other use for. */
const MakeDocumentWindow = dynamic(
  () => import("@/components/modules/settings/modules/documentTemplates/forPerson/MakeDocumentWindow").then((m) => m.MakeDocumentWindow),
  { ssr: false },
);

/**
 * Where no tabs row is there to take (inside a folder, while searching), the bar lies over the table's header row
 * instead of pushing the list down; the column's gap below it is taken back. It still sticks while the list scrolls.
 */
const SelectionSlot: React.FC<{ over: boolean; children: React.ReactNode }> = ({ over, children }) =>
  over ? (
    <div className="sticky top-0 z-20 -mb-6 h-0">
      <div className="absolute inset-x-0 top-0">{children}</div>
    </div>
  ) : (
    <>{children}</>
  );

export const PersonalDocumentsContainer: React.FC<PersonalDocumentsContainerProps> = ({
  userId,
}) => {
  const docs = usePersonalDocuments({ userId });
  const {
    search,
    setSearch,
    sort,
    setSort,
    view,
    setView,
    viewCounts,
    folderFileCounts,
    folderNames,
    isLoading,
    error,
    isEmpty,
    breadcrumbs,
    currentFolderId,
    folders,
    documents,
    openFolder,
    goToBreadcrumb,
    toggleStar,
  } = docs;

  const { data: categories } = useDocumentCategories();

  const { userId: currentUserId } = useCurrentUser();
  // The drop overlay says whose documents a file lands in.
  const { data: owner } = useUser(userId);
  const { isOwnSpace, canEdit, canAddFolders, managesFiles, asksOwner, changesVisibility } = useDocumentRights(userId, owner);
  const canChange = (document: DocumentDTO) => canEdit && (managesFiles || document.uploadedBy === currentUserId);
  const newFolder = canAddFolders ? () => setFolderWindow({ kind: "create" }) : undefined;
  const ownerFirstName = (owner && givenName(owner)) || null;
  const router = useRouter();
  const searchParams = useSearchParams();
  // The Home card's Upload lands here with `?request=`: its upload opens at once.
  const requestToOpen = searchParams?.get("request") ?? null;
  const clearRequestParam = React.useCallback(() => {
    const next = new URLSearchParams(searchParams?.toString() ?? "");
    next.delete("request");
    const query = next.toString();
    router.replace(query ? `?${query}` : "?", { scroll: false });
  }, [router, searchParams]);
  const t = useTranslations("organization");
  const tCommon = useTranslations("common");
  const tSigning = useTranslations("signing");
  const tTemplates = useTranslations("documentTemplates.make");
  const dropTarget = breadcrumbs.length > 1
    ? t("documents.container.dropToFolder", { folder: breadcrumbs[breadcrumbs.length - 1].name })
    : isOwnSpace
      ? t("documents.container.dropToOwn")
      : ownerFirstName
        ? t("documents.container.dropToPerson", { name: ownerFirstName })
        : t("documents.container.dropToThese");

  const isFiltered = search.trim() !== "";
  const atRoot = breadcrumbs.length <= 1;
  // Blank is the person having nothing at all — every view empty, not just the one open. Then the toolbar goes and the
  // empty state carries the two actions. Something in the trash is not nothing: the toolbar is the only way to it.
  const trash = useDocumentTrash(userId, canEdit);
  const isBlank =
    atRoot && !isFiltered && !isLoading && !error && folders.length === 0 && viewCounts.ALL === 0 &&
    !(trash.data && trash.data.total > 0);
  const viewIsEmpty = atRoot && !isFiltered && documents.length === 0;
  const { hidden: hiddenColumns, setHidden: setHiddenColumns } = useHiddenColumns("documents", DOCUMENT_COLUMNS_HIDDEN_BY_DEFAULT);
  // The folder open now, for its tile in the trail.
  const [openedFolder, setOpenedFolder] = useState<DocumentFolderDTO | null>(null);
  const showVisibility = changesVisibility || !isOwnSpace;
  const [uploadFolderId, setUploadFolderId] = useState<string | null | undefined>(undefined);
  // What was dropped before the window opened, each file's progress, and a key that gives each opening a fresh form.
  const [droppedFiles, setDroppedFiles] = useState<File[]>([]);
  const [uploadRound, setUploadRound] = useState(0);
  const uploads = useUploadEach({ userId, parentFolderId: currentFolderId, onDone: () => setAddDocumentOpen(false) });
  const openUpload = (folderId: string | null | undefined, files: File[] = []) => {
    uploads.reset();
    setUploadFolderId(folderId);
    setDroppedFiles(files);
    setUploadRound((n) => n + 1);
    setAddDocumentOpen(true);
  };

  const templates = usePublishedTemplates(asksOwner);
  const [making, setMaking] = useState(false);

  const [showTrash, setShowTrash] = useState(false);
  const [addDocumentOpen, setAddDocumentOpen] = useState(false);

  const refresh = useRefreshDocuments();

  const {
    selected, setSelected, visibleIds, selectedIds, askAboutSelected, clearSelection, toggleSelected, toggleAllSelected,
    deleteWithUndo, runBatch, batchDelete, moveByDrag, changeVisibility,
  } = useFileActions({ userId, documents, ownerFirstName, deleteDocument: docs.deleteDocument });
  const [batchMoveOpen, setBatchMoveOpen] = useState(false);
  const [folderWindow, setFolderWindow] = useState<FolderWindow | null>(null);
  const [fileWindow, setFileWindow] = useState<FileWindow | null>(null);
  const envelopes = useEnvelopesForPerson(userId);
  const signingByDocument = useMemo(() => latestByDocument(envelopes.data), [envelopes.data]);
  const ownerName = owner ? `${owner.firstName ?? ""} ${owner.lastName ?? ""}`.trim() : "";
  const myTasks = useMyTasks(false);
  // The requests I am asked to upload about this person — mine on my own tab, or someone else's I upload for.
  const myRequests = (myTasks.data ?? []).filter((task) => isDocumentRequest(task) && task.subject.id === userId);

  // Dropping anywhere on the tab uploads into the folder currently open, which is what people
  // expect from a file browser. The modal stays for picking a folder or a category explicitly.
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const dragDepth = React.useRef(0);

  const folderOptions = useMemo(
    () => folders.map((folder) => ({
      id: folder.id,
      name: folder.name,
      icon: folder.icon ?? null,
      color: folder.color ?? null,
      fileCount: atRoot ? folderFileCounts.get(folder.id) ?? 0 : undefined,
    })),
    [folders, atRoot, folderFileCounts]
  );

  return (
    <>
      {/* No card around the tab — the toolbar sits under the tab row, flush with the tabs' left edge. */}
      <div
        className="relative flex flex-1 flex-col"
        onDragEnter={(e) => {
          if (!canEdit || !e.dataTransfer.types.includes("Files")) return;
          dragDepth.current += 1;
          setIsDraggingOver(true);
        }}
        onDragOver={(e) => {
          if (canEdit && e.dataTransfer.types.includes("Files")) e.preventDefault();
        }}
        onDragLeave={() => {
          // Dragging over a child fires leave on the parent; count depth instead of flickering.
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setIsDraggingOver(false);
        }}
        onDrop={(e) => {
          if (!canEdit) return;
          e.preventDefault();
          dragDepth.current = 0;
          setIsDraggingOver(false);

          const dropped = Array.from(e.dataTransfer.files ?? []);
          // Letting go opens Upload with the files in it, into the folder open now.
          if (dropped.length > 0) openUpload(undefined, dropped);
        }}
      >
        {/* The drop target. Nothing marks the zone at rest. */}
        {isDraggingOver && (
          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 rounded-card border-[1.5px] border-accent bg-accent-subtle text-accent-text">
            <Icon icon={Upload04Icon} />
            <p className="text-body font-semibold">{t("documents.container.dropTitle")}</p>
            <p className="text-hint text-secondary">{dropTarget}</p>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-6">
          {myRequests.length > 0 && !showTrash && (
            <RequestBoxes
              tasks={myRequests}
              openTaskId={requestToOpen}
              onOpenedAction={clearRequestParam}
              onUploadedAction={() => refresh.filesAndTasks(userId)}
            />
          )}
          {/* A tab that did not load shows no toolbar; nor does a tab with nothing in it. */}
          {!isBlank && !(error && !showTrash) && (
            <div className="flex flex-none items-center gap-4">
              <PersonalDocumentsToolbar
                search={search}
                onSearchChange={setSearch}
                onUploadFromLocal={() => openUpload(undefined)}
                onMakeFromTemplate={templates.length > 0 ? () => setMaking(true) : undefined}
                onCreateFolder={newFolder}
                canEdit={canEdit && !showTrash}
                onRequest={asksOwner && !showTrash ? () => setFileWindow({ kind: "requestAny" }) : undefined}
                onOpenTrash={canEdit && !showTrash ? () => { clearSelection(); setShowTrash(true); } : undefined}
              />
            </div>
          )}

          {/* Inside a folder the trail says which: Documents › its tile and name, and its count. */}
          {!showTrash && breadcrumbs.length > 1 && (
            <div className="flex-none">
              <PersonalDocumentsBreadcrumbs
                items={breadcrumbs}
                current={openedFolder && openedFolder.id === currentFolderId ? openedFolder : { icon: null, color: null }}
                count={isFiltered ? undefined : documents.length}
                onNavigate={(index) => {
                  clearSelection();
                  goToBreadcrumb(index);
                }}
              />
            </div>
          )}

          <div className="flex flex-1 flex-col">
            {showTrash ? (
              <PersonalDocumentsTrash
                userId={userId}
                search={search}
                canRestore={canChange}
                canPurge={canChange}
                onBackAction={() => setShowTrash(false)}
                trail={
                  <PersonalDocumentsBreadcrumbs
                    items={[breadcrumbs[0], { id: null, name: t("documents.container.trash") }]}
                    onNavigate={(index) => {
                      if (index === 0) setShowTrash(false);
                    }}
                  />
                }
              />
            ) : isLoading ? (
              <PersonalDocumentsSkeleton/>
            ) : error ? (
              <ErrorState error={error} title={t("documents.container.loadFailed")} message={t("documents.container.loadFailedBody")} />
            ) : isBlank ? (
              <EmptyState
                scene="documents"
                title={t("documents.container.blankTitle")}
                description={canEdit
                  ? t("documents.container.blankDescriptionEditable")
                  : t("documents.container.blankDescription")}
                action={canEdit ? (
                  <div className="flex gap-2">
                    <Button type="button" onClick={() => openUpload(undefined)}>
                      <Icon icon={Upload01Icon} size="sm" />
                      {t("documents.container.uploadFile")}
                    </Button>
                    {templates.length > 0 && (
                      <Button type="button" variant="secondary" onClick={() => setMaking(true)}>
                        <Icon icon={File02Icon} size="sm" />
                        {tTemplates("menu")}
                      </Button>
                    )}
                    {newFolder && (
                      <Button type="button" variant="secondary" onClick={newFolder}>
                        <Icon icon={FolderAddIcon} size="sm" />
                        {t("documents.container.newFolder")}
                      </Button>
                    )}
                  </div>
                ) : undefined}
              />
            ) : isFiltered && documents.length === 0 ? (
              <NoResults
                title={t("documents.container.noResultsTitle", { query: search.trim() })}
                hint={t("documents.container.noResultsHint")}
              />
            ) : isEmpty && !atRoot ? (
              // Only inside a folder. At the root an empty view (Starred, Expiring) keeps its switch and its own words.
              <EmptyState
                scene="documents"
                title={t("documents.container.emptyFolderTitle")}
                description={canEdit ? t("documents.container.emptyFolderDescription") : ""}
                action={canEdit ? (
                  <Button type="button" variant="secondary" onClick={() => openUpload(currentFolderId ?? undefined)}>
                    <Icon icon={Upload01Icon} size="sm" />
                    {t("documents.folderCard.uploadHere")}
                  </Button>
                ) : undefined}
              />
            ) : (
              <div className="flex flex-1 flex-col gap-6">
                {/* Folders hide while searching: the search looks in every folder. */}
                {!isFiltered && (
                  <PersonalDocumentsFoldersSection
                    folders={folders}
                    fileCounts={atRoot ? folderFileCounts : undefined}
                    onOpen={(folder) => { clearSelection(); setOpenedFolder(folder); openFolder(folder); }}
                    onRename={newFolder ? (folder) => setFolderWindow({ kind: "rename", folder }) : undefined}
                    onDelete={newFolder ? (folder) => setFolderWindow({ kind: "delete", folder }) : undefined}
                    onUploadHere={canEdit ? (folder) => openUpload(folder.id) : undefined}
                    onDropFiles={canEdit ? (folder, files) => openUpload(folder.id, files) : undefined}
                    onDropDocuments={canEdit ? (folder, ids) => void moveByDrag(folder, ids) : undefined}
                    onChangeLook={newFolder ? (folder) => setFolderWindow({ kind: "look", folder }) : undefined}
                  />
                )}

                {/* The bar takes the view tabs' row while rows are selected, so the list does not move under the pointer. */}
                {selectedIds.length > 0 ? (
                  <SelectionSlot over={!(atRoot && !isFiltered)}>
                  <SelectionBar
                    overHeader={!(atRoot && !isFiltered)}
                    count={selectedIds.length}
                    onClear={clearSelection}
                    onAskNoddo={askAboutSelected}
                    extra={selectedIds.length < documents.length ? (
                      <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set(visibleIds))}>
                        {t("documents.container.selectAll", { count: documents.length })}
                      </Button>
                    ) : undefined}
                    actions={[
                      zipDownload(selectedIds, { label: tCommon("actions.download"), tooMany: tCommon("selection.zipLimit", { count: ZIP_FILES }) }),
                      ...(documents.filter((d) => selected.has(d.id)).every(canChange) ? [{ key: "move", label: t("documents.table.moveTo"), icon: FolderTransferIcon, onClick: () => setBatchMoveOpen(true) }] : []),
                      { key: "star", label: t("documents.table.star"), icon: StarIcon, onClick: () => void runBatch("star").then((ok) => ok && clearSelection()) },
                      ...(documents.filter((d) => selected.has(d.id)).every(canChange) ? [{ key: "delete", label: t("documents.table.moveToTrash"), icon: Delete02Icon, danger: true, onClick: () => void batchDelete() }] : []),
                    ]}
                  />
                  </SelectionSlot>
                ) : atRoot && !isFiltered ? (
                  // Each count in its pill, Starred and Expiring with their icons; Expiring is always there
                  // ("Expiring 0"), and the switch stays in every view while the person has any file at all.
                  <div className="flex h-12 items-center">
                    <SegmentedControl
                      aria-label={t("documents.views.label")}
                      fill={false}
                      size="window"
                      className="self-start"
                      value={view}
                      onChange={(next: DocumentsView) => { clearSelection(); setView(next); }}
                      options={(["LOOSE", "ALL", "STARRED", "EXPIRING"] as const).map((v) => ({
                        value: v,
                        label: (
                          <ViewLabel
                            icon={v === "STARRED" ? StarIcon : v === "EXPIRING" ? HourglassIcon : undefined}
                            label={t(`documents.views.${v}`)}
                            count={viewCounts[v]}
                          />
                        ),
                      }))}
                    />
                  </div>
                ) : null}

                {viewIsEmpty ? (
                  // An empty view keeps the switch above it and says what the view is for.
                  view === "STARRED" ? (
                    <EmptyState scene="documents" title={t("documents.container.starredEmptyTitle")} description={t("documents.container.starredEmptyBody")} />
                  ) : view === "EXPIRING" ? (
                    <EmptyState scene="documents" title={tSigning("section.empty.expiring")} description={tSigning("section.empty.expiringBody")} />
                  ) : (
                    <EmptyState
                      scene="documents"
                      title={t(viewCounts.ALL === 0
                        ? "documents.container.blankTitle"
                        : "documents.container.looseEmptyTitle")}
                      description={canEdit ? t("documents.container.emptyFolderDescription") : ""}
                    />
                  )
                ) : (
                <PersonalDocumentsFilesTable
                  view={`${view} ${currentFolderId} ${search}`}
                  documents={documents}
                  sort={sort}
                  onSortChange={setSort}
                  onToggleStar={toggleStar}
                  onDelete={(document) => void deleteWithUndo(document)}
                  canChange={canChange}
                  onChangeVisibility={changesVisibility ? (document, next) => void changeVisibility(document, next) : undefined}
                  personFirstName={isOwnSpace ? null : ownerFirstName}
                  onMove={canEdit ? (document) => setFileWindow({ kind: "move", document }) : undefined}
                  onRename={canEdit ? (document) => setFileWindow({ kind: "rename", document }) : undefined}
                  onPreview={(document) => setFileWindow({ kind: "preview", document })}
                  signingOf={(document) => signingByDocument.get(document.id)}
                  onSendForSignature={asksOwner ? (document) => setFileWindow({ kind: "send", document, again: null }) : undefined}
                  onOpenSigning={(document) => setFileWindow({ kind: "signing", document })}
                  onRequestNew={asksOwner ? (document) => setFileWindow({ kind: "requestNew", document }) : undefined}
                  requestNewOnRow={atRoot && !isFiltered && view === "EXPIRING"}
                  onEditExpiry={canEdit ? (document) => setFileWindow({ kind: "expiry", document }) : undefined}
                  getDownloadUrl={documentService.getPersonalDocumentDownloadUrl}
                  selectedIds={new Set(selectedIds)}
                  draggableToFolders={canEdit && !isFiltered && folders.length > 0}
                  onToggleSelected={toggleSelected}
                  onToggleAllSelected={toggleAllSelected}
                  hiddenColumns={hiddenColumns}
                  showVisibility={showVisibility}
                  folderNames={atRoot && !isFiltered && view === "STARRED" ? folderNames : undefined}
                  groupByFolder={atRoot && !isFiltered && view === "ALL"
                    ? { names: folderNames, looseLabel: t("documents.views.LOOSE") }
                    : undefined}
                  columnPicker={
                    <ColumnPicker
                      columns={DOCUMENT_COLUMNS.filter((c) => c !== "visibility" || showVisibility).map((c) => ({
                        key: c,
                        label: c === "expires" ? tSigning("expiry.expires") : c === "visibility" ? t("documents.table.whoCanSee") : t(`documents.table.${c}`),
                      }))}
                      hidden={hiddenColumns}
                      hiddenByDefault={DOCUMENT_COLUMNS_HIDDEN_BY_DEFAULT}
                      onChange={(next) => void setHiddenColumns(next)}
                    />
                  }
                />
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <UploadDocumentModal
        key={uploadRound}
        isOpen={addDocumentOpen}
        isLoading={uploads.uploading}
        initialFiles={droppedFiles}
        statuses={uploads.statuses}
        folders={folderOptions.filter((f) => f.id !== uploads.newFolder?.id)}
        categories={categories?.filter((c) => c.isActive)}
        personFirstName={isOwnSpace ? null : ownerFirstName}
        personName={isOwnSpace ? null : ownerName}
        defaultFolderId={(uploadFolderId === undefined ? currentFolderId : uploadFolderId) ?? undefined}
        errorMessage={uploads.error}
        onCancelAction={() => {
          uploads.stop();
          setAddDocumentOpen(false);
        }}
        onConfirmAction={(values, current) => void uploads.upload(values, current)}
      />

      {/* The same dialog moves a selection: "Move 3 documents to another folder". */}
      <MoveDocumentModal
        isOpen={batchMoveOpen}
        documentName={t("documents.moveDocument.nDocuments", { count: selectedIds.length })}
        count={selectedIds.length}
        folders={folderOptions}
        onNewFolderAction={newFolder}
        onCancelAction={() => setBatchMoveOpen(false)}
        onConfirmAction={({ folderId }) => {
          void runBatch("move", { folderId: folderId ?? null }).then((ok) => {
            if (!ok) return;
            setBatchMoveOpen(false);
            clearSelection();
          });
        }}
      />

      {making && owner && (
        <MakeDocumentWindow
          person={{ id: userId, name: ownerName, firstName: ownerFirstName ?? ownerName }}
          templates={templates}
          onMade={() => refresh.filesAndTasks(userId)}
          onClose={() => setMaking(false)}
        />
      )}

      <FolderWindows
        userId={userId}
        docs={docs}
        isOwnSpace={isOwnSpace}
        ownerName={ownerName}
        open={folderWindow}
        onClose={() => setFolderWindow(null)}
      />
      <FileWindows
        userId={userId}
        owner={owner}
        ownerName={ownerName}
        ownerFirstName={ownerFirstName}
        docs={docs}
        signingByDocument={signingByDocument}
        folderOptions={folderOptions}
        categories={categories}
        isOwnSpace={isOwnSpace}
        asksOwner={asksOwner}
        showVisibility={showVisibility}
        canChange={canChange}
        onNewFolder={newFolder}
        onTrash={(document) => void deleteWithUndo(document)}
        open={fileWindow}
        onOpen={setFileWindow}
        onClose={() => setFileWindow(null)}
      />
    </>
  );
};
