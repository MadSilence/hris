import type { PublishRequest } from "@/models/hub";

/**
 * What Publish sends. Readers see no versions: a first publish asks a must-read page's readers, and every later one
 * keeps their agreements — asking everyone again is its own action. A page asks by its own date, or by none.
 */
export const buildPublishRequest = (input: { firstPublish: boolean; mustRead: boolean; draftAgreeBy: string | null }): PublishRequest => {
  const agreeBy = input.mustRead ? input.draftAgreeBy : null;
  return input.firstPublish ? { kind: "NEW_VERSION", whatChanged: [], agreeBy } : { kind: "FIX", whatChanged: [], agreeBy };
};
