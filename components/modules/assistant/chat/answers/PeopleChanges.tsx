"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { CountryFlag } from "@/components/ui/CountryFlag";
import type { ProposalChange } from "@/api/modules/proposals/dto";
import { Face } from "./AnswerCard";
import { useProposalWords } from "./useProposalWords";

const SHOWN = 5;

/** A drafted change that moves people: who, from what, to what; the first few until the reader asks for all. */
export const PeopleChanges: React.FC<{ changes: ProposalChange[] }> = ({ changes }) => {
  const t = useTranslations("assistant.answers.card");
  const say = useProposalWords();
  const [all, setAll] = React.useState(false);
  return (
    <>
      <ul className="mt-1.5 flex flex-col">
        {(all ? changes : changes.slice(0, SHOWN)).map((change, i) => (
          <li key={i} className="flex items-center gap-2.5 py-2">
            <Face name={say(change.name)} url={change.person?.avatarUrl} className="size-7" />
            <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{say(change.name)}</span>
            <span className="flex min-w-0 max-w-3/5 items-center gap-1.5 text-label font-normal text-tertiary">
              <span className="truncate">{say(change.from)}</span>
              <Icon icon={ArrowRight01Icon} size="sm" className="size-3 shrink-0" />
              {change.country && <CountryFlag countryCode={change.country} className="size-4 shrink-0 rounded-pill" />}
              <span className="truncate font-semibold text-primary">{say(change.to)}</span>
            </span>
          </li>
        ))}
      </ul>
      {!all && changes.length > SHOWN && (
        <Button type="button" variant="link" size="sm" className="self-start gap-1 px-0" onClick={() => setAll(true)}>
          {t("showAll", { count: changes.length })}
          <Icon icon={ArrowRight01Icon} size="sm" className="size-3" />
        </Button>
      )}
    </>
  );
};
