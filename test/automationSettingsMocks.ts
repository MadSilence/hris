/**
 * Stand-ins for the data hooks of the automations settings' tests, answering from fixtures. Plain functions, not
 * `jest.fn()`: `resetMocks` would empty a `jest.fn` before each test.
 */
import type { UserRefDTO } from "@/models/segment/Segment";
import type { PublicHolidayCalendar } from "@/models/publicHolidays/calendar";
import type { TimeOffPolicy } from "@/models/timeOff/TimeOffPolicy";
import { automationCatalogFixture, userFieldsFixture } from "@/test/fixtures/automationCatalog";

const REFS: Record<string, { id: string; label: string }[]> = {
  offices: [
    { id: "o-vil", label: "Vilnius" },
    { id: "o-war", label: "Warsaw" },
  ],
  departments: [{ id: "d-eng", label: "Engineering" }],
  teams: [{ id: "t-dev", label: "Developers" }],
  roles: [{ id: "r-hr", label: "Admin" }],
  calendars: [{ id: "c-lt", label: "Lithuania" }],
  policies: [{ id: "p-vac", label: "Vacation" }],
};

const noop = () => undefined;

export const referenceOptions = {
  REFERENCE_ENDPOINTS: {},
  withHeld: (options: unknown[]) => options,
  useReferenceOptions: (source: string | undefined) => ({
    options: (source && REFS[source]) || [],
    known: (source && REFS[source]) || [],
    isLoading: false,
    hasEndpoint: true,
  }),
};

export const userFields = {
  USER_FIELDS_QK: ["USER_FIELDS"],
  useUserFields: () => ({ data: userFieldsFixture(), isLoading: false, isError: false, refetch: noop }),
};

export const access = {
  useAccess: () => ({ access: { systemOwner: true }, loading: false }),
};

export const audienceFieldOptions = {
  useAudienceFieldOptions: (source: string) =>
    REFS[source] ? { options: REFS[source], known: REFS[source], isLoading: false, hasOptions: true } : { options: [], known: [], isLoading: false, hasOptions: false },
};

const PEOPLE: UserRefDTO[] = [
  { id: "u-aiste", firstName: "Aistė", lastName: "Jonaitė", email: null, extras: { office: { id: "o-vil", name: "Vilnius" } } },
  { id: "u-marta", firstName: "Marta", lastName: "Nowak", email: null, extras: { office: { id: "o-war", name: "Warsaw" } } },
];

export const segmentResolve = {
  SEGMENT_RESOLVE_QK: "SEGMENT_RESOLVE",
  useSegmentResolve: () => ({
    items: PEOPLE,
    total: PEOPLE.length,
    isLoading: false,
    isError: false,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: () => Promise.resolve(),
    refetch: () => Promise.resolve(),
  }),
};

export const user = {
  useUser: () => ({ data: undefined }),
};

export const userPicker = {
  UserPickerField: () => null,
};

const calendar = (id: string, name: string, sourceCountryCode: string): PublicHolidayCalendar => ({
  id,
  name,
  status: "ACTIVE" as PublicHolidayCalendar["status"],
  sourceType: "MANUAL" as PublicHolidayCalendar["sourceType"],
  sourceExternalId: null,
  sourceCountryCode,
  sourceRegionCode: null,
  weekendSubstitution: "NONE" as PublicHolidayCalendar["weekendSubstitution"],
  autoFillEnabled: false,
  archivedAt: null,
  archivedBy: null,
  holidayCount: 0,
  years: [],
});

export const holidayCalendars = {
  usePublicHolidayCalendars: () => ({
    data: [calendar("c-pl", "Poland", "PL"), calendar("c-lt", "Lithuania", "LT")],
    isLoading: false,
    isError: false,
    refetch: noop,
  }),
};

const policy = (id: string, name: string, yearlyQuota: number | null, unlimitedQuota = false, status = "ACTIVE") =>
  ({ id, name, yearlyQuota, unlimitedQuota, status, archivedAt: null }) as TimeOffPolicy;

export const timeOffPolicies = {
  useTimeOffPolicies: () => ({
    data: [policy("p-vac", "Vacation", 26), policy("p-par", "Parental leave", null, true), policy("p-new", "Sabbatical", 10, false, "DRAFT")],
    isLoading: false,
    isError: false,
    refetch: noop,
  }),
};

export const automationHooks = {
  useAutomationCatalog: () => ({ data: automationCatalogFixture(), isLoading: false, isError: false }),
};

/** The forms a Send a form step picks from: one, and nothing read over the network. */
const firstMonth = { id: "form-1", name: "First month check-in", look: { colour: "ACCENT", icon: "TASK" }, archivedAt: null };
/** A flow's own copy: read by id, on no list. */
const ownCopy = { id: "form-copy", name: "First month check-in (copy)", look: { colour: "ACCENT", icon: "TASK" }, archivedAt: null };

export const formsHooks = {
  useForms: () => ({ data: [firstMonth], isLoading: false }),
  useForm: () => ({ data: undefined }),
  useFormsById: (ids: string[]) => ids.map((id) => ({ data: [firstMonth, ownCopy].find((f) => f.id === id) })),
};
