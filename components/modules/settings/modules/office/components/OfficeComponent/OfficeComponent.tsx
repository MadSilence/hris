"use client";

import { useTranslations } from "next-intl";
import { FC, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Office } from "@/models/office";
import { useCreateOfficeAction } from "@/components/modules/settings/modules/office/hooks/useCreateOfficeAction";
import type { CreateOfficeActionInput } from "@/components/modules/settings/modules/office/actions/createOfficeAction";
import { ActionStatus } from "@/components/models/ActionStatus";
import { TableBody, TableCell, TableHead, TableHeader, TableRow, } from "@/components/desact/table";
import { Button } from "@/components/desact/button";
import { Archive02Icon, ArchiveArrowUpIcon, Download01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { DataTable, stickyColumn, TruncatedText } from "@/components/ui/DataTable";
import { fittedFrame, useFittedTable,  } from "@/components/ui/FittedColumns";
import { OFFICE_COLUMNS } from "./columns";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ListEmptyState } from "@/components/feedback/ListEmptyState";
import { RowAction, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { showActionError, showError } from "@/lib/errors/errorToast";
import {
  useArchiveOfficeAction,
  useRestoreOfficeAction,
} from "@/components/modules/settings/modules/office/hooks/useArchiveOfficeAction";
import type { AssignedUsersStrategy } from "@/components/modules/settings/modules/office/actions/archiveOfficeAction";
import { ArchiveOfficeModal } from "@/components/modules/settings/modules/office/components/modals/ArchiveOfficeModal";
import { CreateOfficeModal } from "@/components/modules/settings/modules/office/components/modals/CreateOfficeModal";
import { CreateOfficeFormValues } from "../modals/CreateOfficeModal/CreateOfficeForm";
import { OfficeSettingsSkeleton } from "./OfficeSettingsSkeleton";
import {
  ExportDataModal,
  ExportDataFormValues,
  triggerExportDownload,
} from "@/components/modules/settings/shared/ExportDataModal";
import { reportError } from "@/lib/monitoring/reportError";

type Props = {
  initialOffices: Office[];
  isLoading: boolean;
};

export const OfficeComponent: FC<Props> = ({
  initialOffices,
  isLoading,
}) => {
  const t = useTranslations("structure.offices");
  const tPlaces = useTranslations("structure.places");
  const tCommon = useTranslations("common");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);

  const createOfficeAction = useCreateOfficeAction();
  const archiveAction = useArchiveOfficeAction();
  const restoreAction = useRestoreOfficeAction();
  // Archive is reached from the row as well as the detail page. The dialog is the detail page's own: it asks
  // what happens to the people assigned here.
  const [archiving, setArchiving] = useState<Office | null>(null);

  const openCreate = () => {
    createOfficeAction.reset();
    setIsCreateOpen(true);
  };

  const router = useRouter();

  // Success closes the dialog; a refusal keeps it open with the reason. The action answers 200 either way,
  // so only the envelope says no.
  useEffect(() => {
    if (createOfficeAction.data?.status === ActionStatus.SUCCESS) {
      setIsCreateOpen(false);
    }
  }, [createOfficeAction.data?.status]);

  const handleRowClick = (row: Office) => {
    router.push(`/settings/general/offices/${row.id}`);
  };

  const handleCreate = (values: CreateOfficeFormValues) => {
    const payload: CreateOfficeActionInput = {
      name: values.name,
      description: values.description,
      email: values.email,
      phone: values.phone,
      isRemote: values.isRemote,
      country: values.country,
      city: values.city,
      street: values.street,
      building: values.building,
      postCode: values.postCode,
    };

    createOfficeAction.mutate(payload);
  };

  const handleArchive = (strategy: AssignedUsersStrategy) => {
    if (!archiving) return;
    archiveAction.mutate(
      { id: archiving.id, assignedUsersStrategy: strategy },
      {
        onSuccess: (result) => {
          if (result.status !== ActionStatus.ERROR) setArchiving(null);
        },
      },
    );
  };

  const handleRestore = (office: Office) => {
    restoreAction.mutate(office.id, {
      onSuccess: (result) => {
        if (result.status === ActionStatus.ERROR) showActionError(result);
      },
    });
  };

  const handleExport = async ({ format }: ExportDataFormValues) => {
    try {
      await triggerExportDownload("/api/offices/export", format);
      setIsExportOpen(false);
    } catch (error) {
      reportError(error, "officesExport");
      showError(error);
    }
  };

  const archivedCount = useMemo(
    () => initialOffices.filter((o) => o.archived).length,
    [initialOffices],
  );

  const filteredSorted = useMemo(() => {
    const q = query.trim().toLowerCase();

    /* A switch between two views: on shows only archived, off shows everything else. */
    const base = initialOffices.filter((o) => (showArchived ? o.archived : !o.archived));

    const rows = q
      ? base.filter((o) =>
        [
          o.name,
          o.country,
          o.city,
          o.street,
          o.email ?? "",
          o.phone ?? "",
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q)),
      )
      : base;

    return rows.slice().sort((a, b) => a.name.localeCompare(b.name));
  }, [initialOffices, query, showArchived]);

  const fit = useFittedTable(OFFICE_COLUMNS, initialOffices, filteredSorted);

  return (
    <>
      <div className="py-6">
        <ListToolbar
          search={{ searchIn: "offices", value: query, onChange: setQuery }}
          archived={{ count: archivedCount, showing: showArchived, onChange: setShowArchived }}
          secondary={
            <PermissionGate resource="ORG.OFFICE" action="EDIT">
              <Button type="button"
                size="icon"
                variant="secondary"
                aria-label={t("list.export")}
                onClick={() => setIsExportOpen(true)}
              >
                <Icon icon={Download01Icon} size="sm" />
              </Button>
            </PermissionGate>
          }
          primary={
            <PermissionGate resource="ORG.OFFICE" action="EDIT">
              <Button glyph="add" type="button" onClick={openCreate} >
                {t("list.add")}
              </Button>
            </PermissionGate>
          }
        />
      </div>

      {isLoading ? (
        <OfficeSettingsSkeleton/>
      ) : filteredSorted.length === 0 ? (
        <ListEmptyState
          query={query}
          archivedView={showArchived}
          scene="office"
          title={t("list.emptyTitle")}
          description={t("list.emptyDescription")}
          archivedDescription={t("list.archivedDescription")}
          onCreate={openCreate}
          createLabel={t("list.add")}
          createAccess={{ resource: "ORG.OFFICE" }}
        />
      ) : (
        <DataTable {...fittedFrame(fit)}>
          <TableHeader className="[&_tr]:border-divider [&_tr]:border-t-0">
            <TableRow>
              <TableHead style={fit.head(0)} {...stickyColumn("name")}>{tCommon("fields.name")}</TableHead>
              <TableHead style={fit.head(1)}>{tPlaces("country")}</TableHead>
              <TableHead style={fit.head(2)}>{tPlaces("assignedUsers")}</TableHead>
              <TableHead style={fit.head(3)}>{tPlaces("address")}</TableHead>
              <TableHead style={fit.head(4)}>{tCommon("fields.email")}</TableHead>
              <TableHead style={fit.head(5)}>{t("phone")}</TableHead>
              <TableHead style={fit.head(6)}><span className="sr-only">{tCommon("fields.actions")}</span></TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredSorted.map((o) => (
              <TableRow
                key={o.id}
                className={`group cursor-pointer border-divider hover:bg-subtle [&_td]:py-2 ${
                  ""
                }`}
                onClick={() => handleRowClick(o)}
              >
                <TableCell className="py-3" {...stickyColumn("name")}>
                  <span className="flex min-w-0 items-center gap-2">
                    <TruncatedText text={o.name} />
                    {o.archived && <StatusBadge status="archived"/>}
                  </span>
                </TableCell>

                <TableCell className="text-tertiary">
                  <TruncatedText className="block" text={o.country ?? ""} />
                </TableCell>

                <TableCell className="text-tertiary">
                  {o.assignedUsersCount}
                </TableCell>

                <TableCell className="text-tertiary">
                  <TruncatedText className="block" text={[o.street, o.building, o.postCode, o.city, o.country].filter(Boolean).join(", ")} />
                </TableCell>

                <TableCell className="text-tertiary">
                  <TruncatedText className="block" text={o.email ?? ""} />
                </TableCell>

                <TableCell className="text-tertiary">
                  <TruncatedText className="block" text={o.phone ?? ""} />
                </TableCell>

                <TableCell className="text-right">
                  <PermissionGate resource="ORG.OFFICE" action="EDIT">
                    <RowActionsMenu label={t("list.rowActions")} stopPropagation>
                      {o.archived ? (
                        <RowAction
                          icon={<Icon icon={ArchiveArrowUpIcon} size="sm" />}
                          onClick={() => handleRestore(o)}
                          disabled={restoreAction.isPending}
                        >
                          {tPlaces("unarchive")}
                        </RowAction>
                      ) : (
                        <RowAction icon={<Icon icon={Archive02Icon} size="sm" />} onClick={() => setArchiving(o)}>
                          {tCommon("actions.archive")}
                        </RowAction>
                      )}
                    </RowActionsMenu>
                  </PermissionGate>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </DataTable>
      )}

      <CreateOfficeModal
        isOpen={isCreateOpen}
        isLoading={createOfficeAction.isPending}
        errorMessage={
          createOfficeAction.data?.status === ActionStatus.ERROR
            ? createOfficeAction.data.errorMessage
            : null
        }
        fieldErrors={
          createOfficeAction.data?.status === ActionStatus.ERROR
            ? createOfficeAction.data.fieldErrors
            : null
        }
        onConfirmAction={handleCreate}
        onRequestCloseAction={() => {
          setIsCreateOpen(false);
          createOfficeAction.reset();
        }}
      />

      {archiving && (
        <ArchiveOfficeModal
          isOpen
          isLoading={archiveAction.isPending}
          errorMessage={archiveAction.data?.status === ActionStatus.ERROR ? archiveAction.data.errorMessage : null}
          office={archiving}
          onConfirmAction={handleArchive}
          onRequestCloseAction={() => {
            setArchiving(null);
            archiveAction.reset();
          }}
        />
      )}

      <ExportDataModal
        isOpen={isExportOpen}
        title={t("list.export")}
        rowCount={initialOffices.length}
        rowKind="offices"
        description={t("list.exportDescription")}
        includedText={t("list.exportIncluded")}
        onCancelAction={() => setIsExportOpen(false)}
        onConfirmAction={handleExport}
      />
    </>
  );
};
