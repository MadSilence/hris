/** What the Logs filters offer, served by the backend so it cannot drift from what the product writes. */
export type ActivityCatalog = {
  modules: { code: string; label: string }[];
  actions: { code: string; label: string; module: string; entity: string | null; verb: string | null }[];
  verbs: { code: string; label: string }[];
  entities: { code: string; label: string }[];
};
