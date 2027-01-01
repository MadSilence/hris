"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, PencilEdit02Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { AiField, useControlledAiFieldState } from "@/components/modules/assistant";
import { useAssistant } from "@/components/providers/AssistantContext";
import { StartCard, StartCards, StartWindow } from "@/components/ui/StartWindow";
import { freeCopyName } from "@/lib/copyName";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import type { Role } from "@/models/role/Role";
import { effectiveIn } from "@/models/role/grid/draft";
import { columnsOf, GRID_ROWS, levelsIn, type LevelId, type PlainColumn, type RowId } from "@/models/role/grid/rows";
import { useGridWords } from "../grid/useGridWords";
import { useCreateRoleAction } from "../hooks/Role/useCreateRoleAction/useCreateRoleAction";
import { useDuplicateRoleAction } from "../hooks/Role/useDuplicateRoleAction/useDuplicateRoleAction";
import { useRoleAccessGrid, type RoleGrid } from "../page/useRoleGrid";
import type { AccessDraft } from "@/models/role/grid/draft";
import { rolesInOrder } from "../utils/roleOrder";

/** How many things a card says a role gives. */
const SAID = 2;

/**
 * New role: described to noddo AI, a copy of one of the company's roles, or an empty one. The last two open on its own page, where the name and the
 * access are settled. A role that gives more than the reader has is left out: the server refuses its copy.
 */
export const NewRoleDialog: React.FC<{ open: boolean; roles: Role[]; onOpenChange: (open: boolean) => void; onCreated: (id: string) => void }> = ({
  open, roles, onOpenChange, onCreated,
}) => {
  const t = useTranslations("roles.new");
  const tSettings = useTranslations("settings");
  const create = useCreateRoleAction();
  const duplicate = useDuplicateRoleAction();
  const { ask } = useAssistant();
  const [described, setDescribed] = React.useState("");
  const field = useControlledAiFieldState(described, setDescribed);
  const id = React.useId();
  const [chip, setChip] = React.useState<"yours" | null>(null);
  const busy = create.isPending || duplicate.isPending;
  const names = roles.map((role) => role.name);
  const everyone = roles.find((role) => role.isDefault);
  const copied = rolesInOrder(roles).filter((role) => !role.archived && !role.systemOwner && role.locked !== "BEYOND_YOURS");

  const make = async (made: Promise<{ id: string }>) => {
    try {
      const { id } = await made;
      showSuccess(t("created"));
      onCreated(id);
    } catch (error) {
      showError(error);
    }
  };

  return (
    <StartWindow
      open={open}
      onOpenChange={onOpenChange}
      title={t("title")}
      describe={
        <>
          <label htmlFor={id} className="mb-1.5 text-label text-primary">{t("describe")}</label>
          <AiField
            state={field}
            takesFiles
            id={id}
            size="big"
            label={t("describe")}
            hint={t("describeHint")}
            draft={{ label: t("draft"), busyLabel: t("drafting") }}
            onSend={(text, files) => {
              onOpenChange(false);
              ask(t("ask", { text: text.trim() }), files);
            }}
            autoFocus
          />
        </>
      }
      section={t("section")}
      chips={[{ id: null, label: t("all") }, { id: "yours", label: t("yours") }]}
      chip={chip}
      onChip={setChip}
      scratch={{
        label: t("fromScratch"),
        loading: create.isPending,
        onClick: () => !busy && void make(create.mutateAsync({ name: freeCopyName(t("scratchName"), names) })),
      }}
    >
      <StartCards>
        {copied.map((role) => (
          <RoleCard
            key={role.id}
            role={role}
            everyone={everyone}
            onClick={() => !busy && void make(duplicate.mutateAsync({
              id: role.id,
              name: freeCopyName(tSettings("roles.table.copyName", { name: role.name }), names),
            }))}
          />
        ))}
      </StartCards>
    </StartWindow>
  );
};

const RoleCard: React.FC<{ role: Role; everyone?: Role; onClick: () => void }> = ({ role, everyone, onClick }) => {
  const t = useTranslations("roles");
  const words = useGridWords(role.isTeamLead);
  const grid = useRoleAccessGrid(role, everyone);
  return (
    <StartCard
      kind={<span className="font-medium text-accent-text">{t("new.yourRole")}</span>}
      count={t("compare.people", { count: role.userCount ?? 0 })}
      name={role.name}
      lines={givenBy(grid).map(({ row, level }) => ({
        icon: level === "sees" ? ViewIcon : row === "timeOff" && level === "manages" ? CheckmarkCircle02Icon : PencilEdit02Icon,
        text: t("new.gives", { level: words.level(level), row: words.label(row) }),
      }))}
      onClick={onClick}
    />
  );
};

const PLAIN: readonly PlainColumn[] = ["company", "department", "team", "reports", "own"];

/** The first things a role gives beyond what everyone has, each at its highest level. */
const givenBy = ({ draft, base }: RoleGrid<AccessDraft>): { row: RowId; level: LevelId }[] =>
  GRID_ROWS.flatMap((row) => {
    if (row.mute) return [];
    const best = PLAIN.filter((column) => columnsOf(row).includes(column)).flatMap((column) => {
      const { level } = effectiveIn(draft, base, row, column);
      return level > effectiveIn({}, base, row, column).level ? [{ row: row.id, at: level, level: levelsIn(row, column)[level - 1].id }] : [];
    }).sort((a, b) => b.at - a.at)[0];
    return best ? [best] : [];
  }).slice(0, SAID);
