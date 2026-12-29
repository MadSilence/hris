import { hrisApiHubClient, type AgreementExportFilters } from "@/api/modules/hub/clients";
import { resolveBackendAssetUrl } from "@/api/modules/users/mappers/userMapper/resolveBackendAssetUrl";
import type {
  AgreementTab,
  AudienceResolveRequest,
  DraftWrite,
  FeedScope,
  HubSettingsWrite,
  ManagePostRow,
  MoveRequest,
  PageCreate,
  PagePropsWrite,
  PersonRef,
  PostCard,
  PostStatusFilter,
  PostWrite,
  ReorderRequest,
  SavedType,
  SectionDeleteRequest,
  SectionWrite,
} from "@/models/hub";

/** Every avatar in the product: the backend's `/uploads/…` path as a page writes it (relative). */
const person = (p: PersonRef | null | undefined): PersonRef | null =>
  p ? { ...p, avatarUrl: resolveBackendAssetUrl(p.avatarUrl) } : null;
const card = (c: PostCard): PostCard => ({ ...c, author: person(c.author) });
const row = (r: ManagePostRow): ManagePostRow => ({ ...r, author: person(r.author) });

/**
 * The seam for the company hub: every transport — a route handler, a server action, an RSC — calls this. Nothing is
 * filtered here: who may read what is Java's answer (the audience, `hub_visibility`), and who may manage is
 * `HUB.NEWS` and `HUB.HANDBOOK` in Java's `AccessEngine`.
 */
export class HrisApiHubService {
  // ── reading ──
  home = async (scope: FeedScope) => {
    const dto = await hrisApiHubClient.home(scope);
    return { ...dto, pinned: dto.pinned ? card(dto.pinned) : null, posts: dto.posts.map(card) };
  };
  posts = async (params: { scope: FeedScope; q: string | null; cursor: string | null }) => {
    const dto = await hrisApiHubClient.posts(params);
    return { ...dto, items: dto.items.map(card) };
  };
  post = async (id: string) => {
    const dto = await hrisApiHubClient.post(id);
    return { ...dto, author: person(dto.author) };
  };
  handbook = () => hrisApiHubClient.handbook();
  page = async (id: string) => {
    const dto = await hrisApiHubClient.page(id);
    return { ...dto, owner: person(dto.owner) };
  };
  agree = (id: string, revisionId: string) => hrisApiHubClient.agree(id, revisionId);
  agreements = () => hrisApiHubClient.agreements();
  saved = () => hrisApiHubClient.saved();
  save = (type: SavedType, id: string) => hrisApiHubClient.save(type, id);
  unsave = (type: SavedType, id: string) => hrisApiHubClient.unsave(type, id);
  search = (q: string, pagesOnly: boolean) => hrisApiHubClient.search(q, pagesOnly);
  file = (id: string) => hrisApiHubClient.file(id);

  // ── managing: posts ──
  overview = async () => {
    const dto = await hrisApiHubClient.overview();
    return { ...dto, latestPosts: dto.latestPosts.map(row) };
  };
  managePosts = async (status: PostStatusFilter, q: string | null) => (await hrisApiHubClient.managePosts(status, q)).map(row);
  createPost = (write: PostWrite) => hrisApiHubClient.createPost(write);
  postEdit = (id: string) => hrisApiHubClient.postEdit(id);
  updatePost = (id: string, write: PostWrite) => hrisApiHubClient.updatePost(id, write);
  publishPost = (id: string) => hrisApiHubClient.publishPost(id);
  schedulePost = (id: string, publishAt: string) => hrisApiHubClient.schedulePost(id, publishAt);
  cancelSchedule = (id: string) => hrisApiHubClient.cancelSchedule(id);
  pinPost = (id: string) => hrisApiHubClient.pinPost(id);
  unpinPost = (id: string) => hrisApiHubClient.unpinPost(id);
  duplicatePost = (id: string) => hrisApiHubClient.duplicatePost(id);
  deletePost = (id: string) => hrisApiHubClient.deletePost(id);

  /** Writes a post, creating one that does not exist yet; `version` is what its next save sends, null for a new one. */
  savePost = async (input: { id: string | null; write: PostWrite }): Promise<{ id: string; version: number | null }> => {
    if (!input.id) return { id: (await hrisApiHubClient.createPost(input.write)).id, version: null };
    return { id: input.id, version: (await hrisApiHubClient.updatePost(input.id, input.write)).version };
  };

  // ── managing: what was archived or deleted ──
  removed = () => hrisApiHubClient.removed();
  restorePage = (id: string, sectionId: string | null) => hrisApiHubClient.restorePage(id, sectionId);
  restorePost = (id: string) => hrisApiHubClient.restorePost(id);

  // ── managing: the handbook ──
  pageTree = async () => {
    const dto = await hrisApiHubClient.pageTree();
    return {
      ...dto,
      sections: dto.sections.map((s) => ({ ...s, pages: s.pages.map((p) => ({ ...p, owner: person(p.owner) })) })),
    };
  };
  createSection = (write: SectionWrite) => hrisApiHubClient.createSection(write);
  updateSection = (id: string, write: SectionWrite) => hrisApiHubClient.updateSection(id, write);
  reorderSections = (request: ReorderRequest) => hrisApiHubClient.reorderSections(request);
  sectionDeleteImpact = (id: string) => hrisApiHubClient.sectionDeleteImpact(id);
  deleteSection = (id: string, request: SectionDeleteRequest) => hrisApiHubClient.deleteSection(id, request);
  createPage = (request: PageCreate) => hrisApiHubClient.createPage(request);
  /** An unpublished page that starts with text. One whose text is refused is taken away again, not left empty. */
  createPageFrom = async ({ sectionId, title, body }: { sectionId: string; title: string; body: string }) => {
    const created = await hrisApiHubClient.createPage({ sectionId });
    try {
      await hrisApiHubClient.saveDraft(created.id, { title, body, icon: null, color: null, mustRead: null, agreeBy: null, expectedVersion: null });
    } catch (error) {
      await hrisApiHubClient.deletePage(created.id).catch(() => undefined);
      throw error;
    }
    return created;
  };
  pageEdit = async (id: string) => {
    const dto = await hrisApiHubClient.pageEdit(id);
    return { ...dto, owner: person(dto.owner) };
  };
  saveDraft = (id: string, write: DraftWrite) => hrisApiHubClient.saveDraft(id, write);
  updatePageProps = (id: string, write: PagePropsWrite) => hrisApiHubClient.updatePageProps(id, write);
  discardDraft = (id: string) => hrisApiHubClient.discardDraft(id);
  askAgain = (id: string, agreeBy: string | null) => hrisApiHubClient.askAgain(id, agreeBy);
  previewPage = async (id: string) => {
    const dto = await hrisApiHubClient.previewPage(id);
    return { ...dto, owner: person(dto.owner) };
  };
  movePage = (id: string, request: MoveRequest) => hrisApiHubClient.movePage(id, request);
  reorderPages = (request: ReorderRequest) => hrisApiHubClient.reorderPages(request);
  duplicatePage = (id: string) => hrisApiHubClient.duplicatePage(id);
  deletePage = (id: string) => hrisApiHubClient.deletePage(id);

  // ── managing: who agreed ──
  whoAgreed = async (id: string, tab: AgreementTab) => {
    const dto = await hrisApiHubClient.whoAgreed(id, tab);
    return { ...dto, rows: dto.rows.map((r) => ({ ...r, avatarUrl: resolveBackendAssetUrl(r.avatarUrl) })) };
  };
  exportAgreements = (id: string, tab: AgreementTab, filters?: AgreementExportFilters) =>
    hrisApiHubClient.exportAgreements(id, tab, filters);

  // ── files, audience, settings ──
  uploadFile = (file: File) => hrisApiHubClient.uploadFile(file);
  audienceRoles = () => hrisApiHubClient.audienceRoles();

  resolveAudience = async (request: AudienceResolveRequest) => {
    const dto = await hrisApiHubClient.resolveAudience(request);
    return { ...dto, people: dto.people.map((p) => person(p) as PersonRef) };
  };
  settings = () => hrisApiHubClient.settings();
  updateSettings = async (write: HubSettingsWrite) => {
    await hrisApiHubClient.updateSettings(write);
    return this.settings();
  };
}

export const hrisApiHubService = new HrisApiHubService();
