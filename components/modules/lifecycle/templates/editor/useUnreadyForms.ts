import * as React from "react";
import { useForms } from "@/components/modules/forms/hooks";

/** The ids of the forms that could not be sent as they are, or null while they are not known. */
export const useUnreadyForms = (enabled: boolean): ReadonlySet<string> | null => {
  const { data } = useForms(enabled);
  return React.useMemo(() => (data ? new Set(data.filter((x) => x.ready === false).map((x) => x.id)) : null), [data]);
};
