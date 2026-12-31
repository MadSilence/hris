"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";

type Query = { isLoading: boolean; isError: boolean; refetch: () => unknown };

/** What an open list shows while its options are on their way, or did not come. */
export const useListState = () => {
  const t = useTranslations("common");
  return function listState(query: Query): ReactNode {
    return query.isLoading ? (
      <div className="flex justify-center py-6"><NodRing size="md" /></div>
    ) : query.isError ? (
      <div role="alert" className="flex justify-center py-4">
        <Button
          type="button"
          variant="link"
          size="sm"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => void query.refetch()}
        >
          {t("actions.retry")}
        </Button>
      </div>
    ) : undefined;
  };
};
