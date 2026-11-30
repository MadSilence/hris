import { internalApiClient } from "@/components/clients/apiClient";
import { saveResponse } from "@/components/modules/settings/shared/ExportDataModal/triggerExportDownload";

/**
 * Downloads everything the company holds about a person (GDPR Art. 15/20, P17) and saves the ZIP under Java's name.
 * No "confirm it is you" (O3, QA31): the export is journalled.
 */
export const exportPersonalData = async (userId: string): Promise<void> => {
  const response = await internalApiClient.fetch(
    `/users/${encodeURIComponent(userId)}/personal-data-export`, { method: "POST" },
  );
  await saveResponse(response, "personal-data.zip");
};
