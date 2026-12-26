"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { useSettingsTracks } from "@/components/modules/settings/shared/SettingsSheet";
import { messageForError } from "@/lib/errors/errorMessages";
import type { JobFamily, JobLevel, JobRole } from "@/models/job";
import { useCreateJobRole, useOpenJobRoleLevel } from "./hooks/useJobCatalog";
import { LevelDot, MATRIX_ROW } from "./MatrixRow";

/** "Add a role" under a family; pressed, a row to type role after role in, with the levels to open for each. */
export const AddRoleRow: React.FC<{
  family: JobFamily;
  levels: JobLevel[];
  adding: boolean;
  onStart: () => void;
  onAdded: (id: string) => void;
  onClose: () => void;
}> = ({ family, levels, adding, onStart, onAdded, onClose }) => {
  const t = useTranslations("structure.jobCatalog.list");
  if (adding) return <TypedRole family={family} levels={levels} onAdded={onAdded} onClose={onClose} />;
  return (
    <div role="row" className="flex min-h-[52px] items-center border-t border-divider px-[34px]">
      <span role="cell">
        <button
          type="button"
          aria-label={t("addRoleTo", { family: family.name })}
          onClick={onStart}
          className="flex items-center gap-1.5 rounded-control text-body font-medium text-accent-text outline-none focus-visible:shadow-focus"
        >
          <Icon icon={Add01Icon} size="sm" />
          {t("addRole")}
        </button>
      </span>
    </div>
  );
};

const TypedRole: React.FC<{
  family: JobFamily;
  levels: JobLevel[];
  onAdded: (id: string) => void;
  onClose: () => void;
}> = ({ family, levels, onAdded, onClose }) => {
  const t = useTranslations("structure.jobCatalog.list");
  const tracks = useSettingsTracks();
  const create = useCreateJobRole();
  const openLevel = useOpenJobRoleLevel();
  const [name, setName] = React.useState("");
  const [picked, setPicked] = React.useState<readonly string[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  /** Names sent and not answered: the row stays to show a refusal. */
  const waiting = React.useRef(0);
  const line = React.useRef<Promise<void>>(Promise.resolve());

  const send = async (typed: string, at: readonly string[]) => {
    let role: JobRole;
    try {
      role = await create.mutateAsync({ familyId: family.id, name: typed });
    } catch (refusal) {
      setError(messageForError(refusal));
      // What was refused comes back to be corrected, unless the next one is already being typed.
      setName((now) => now || typed);
      setPicked((now) => (now.length > 0 ? now : at));
      return;
    }
    onAdded(role.id);
    try {
      for (const levelId of at) await openLevel.mutateAsync({ id: role.id, levelId });
      setError(null);
    } catch (refusal) {
      // The role is in the list already: its levels are opened there, not by adding it again.
      setError(messageForError(refusal));
    }
  };
  const add = () => {
    const typed = name.trim();
    if (!typed) return;
    setName("");
    setPicked([]);
    // The next name may be typed before the last one is saved: they are sent one after another.
    waiting.current += 1;
    line.current = line.current.then(() => send(typed, picked)).finally(() => { waiting.current -= 1; });
  };

  return (
    <>
      <div role="row" style={{ gridTemplateColumns: tracks }} className={MATRIX_ROW}>
        <span role="cell">
          <Input
            autoFocus
            value={name}
            maxLength={255}
            aria-label={t("roleName")}
            aria-invalid={Boolean(error) || undefined}
            onChange={(event) => { setName(event.target.value); setError(null); }}
            onKeyDown={(event) => {
              if (event.key === "Enter") { event.preventDefault(); add(); }
              if (event.key === "Escape" && waiting.current === 0) onClose();
            }}
            onBlur={() => { if (!name.trim() && !error && waiting.current === 0) onClose(); }}
          />
        </span>
        {levels.map((level) => (
          <span role="cell" key={level.id} className="text-center">
            <LevelDot
              label={t("pickLevel", { level: level.name })}
              picked={picked.includes(level.id)}
              onClick={() => setPicked((now) => (now.includes(level.id) ? now.filter((id) => id !== level.id) : [...now, level.id]))}
            />
          </span>
        ))}
      </div>
      <div className="border-t border-divider px-[34px] py-3.5 text-label font-normal text-secondary">
        {error ? <FieldError className="mt-0">{error}</FieldError> : levels.length > 0 ? t("roleHint") : t("roleHintNoLevels")}
      </div>
    </>
  );
};
