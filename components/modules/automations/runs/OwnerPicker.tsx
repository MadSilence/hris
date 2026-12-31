"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { ButtonCombobox } from "@/components/ui/Combobox";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { emptySegment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import { PEOPLE_EXTRAS, PersonOptionBody } from "./seams";

const EVERYONE = emptySegment();

/**
 * "Choose an owner" under a failed task or review step: the primary button turns into the directory's search, and one
 * person is picked from what it finds.
 */
export const OwnerPicker: React.FC<{ busy: boolean; onPick: (userId: string) => void }> = ({ busy, onPick }) => {
  const t = useTranslations("automationsRuns");
  const tCommon = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const q = useDebouncedValue(query, 300);
  const people = useSegmentResolve(EVERYONE, open, q, PEOPLE_EXTRAS);

  const onScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const el = event.currentTarget;
    if (!people.hasNextPage || people.isFetchingNextPage) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 96) void people.fetchNextPage();
  };

  return (
    <ButtonCombobox
      open={open}
      onOpenChange={setOpen}
      onQueryChange={setQuery}
      onPick={(userId) => {
        setOpen(false);
        onPick(userId);
      }}
      options={people.items.map((person) => ({
        value: person.id,
        label: displayName(person) || person.email || "",
        chip: <PersonOptionBody person={person} query={query} />,
      }))}
      listState={
        people.isLoading ? (
          <div className="flex justify-center py-6">
            <NodRing label={t("run.pickerLoading")} />
          </div>
        ) : undefined
      }
      onListScroll={onScroll}
      emptyLabel={t("run.pickerEmpty")}
      findLabel={tCommon("searchBox.placeholder", { thing: tCommon("searchBox.in.people") })}
      className="h-9 w-70"
      renderButton={(trigger) => (
        <Button type="button" loading={busy} disabled={busy} {...trigger}>
          {t("run.chooseOwner")}
        </Button>
      )}
    />
  );
};
