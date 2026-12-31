import * as React from "react";
import { useDocumentTemplates } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { canBeSigned } from "@/models/documentTemplates";

/** The ids of the templates that can go out for signature, or null while they are not known. */
export const useSignableTemplates = (enabled: boolean): ReadonlySet<string> | null => {
  const { data } = useDocumentTemplates(false, enabled);
  return React.useMemo(() => (data ? new Set(data.filter(canBeSigned).map((x) => x.id)) : null), [data]);
};
