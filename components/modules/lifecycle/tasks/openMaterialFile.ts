import { internalApiClient } from "@/components/clients/apiClient";
import { showError } from "@/lib/errors/errorToast";
import { saveBlob } from "@/lib/saveBlob";
import type { Material } from "@/models/lifecycle";

/** Opens a material file a task carries. */
export async function openMaterialFile(material: Material) {
  if (!material.fileId) return;
  try {
    const res = await internalApiClient.fetch(`/lifecycle/files/${material.fileId}/download`, { method: "GET" });
    saveBlob(await res.blob(), material.name ?? "file");
  } catch (e) {
    showError(e);
  }
}
