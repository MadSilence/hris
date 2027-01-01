import type { ChatOrigin } from "@/models/assistant";

/**
 * Which tab a page is, by its address — the chip's page, a new chat's origin and its ideas. The first prefix that
 * matches wins, so a person's profile is found before the People list.
 */
const ROUTES: { prefix: string; origin: ChatOrigin }[] = [
  { prefix: "/organization/people/", origin: "profile" },
  { prefix: "/organization/people", origin: "people" },
  { prefix: "/organization", origin: "people" },
  { prefix: "/dashboard", origin: "home" },
  { prefix: "/chat", origin: "chat" },
  { prefix: "/calendar", origin: "calendar" },
  { prefix: "/attendance", origin: "attendance" },
  { prefix: "/salary", origin: "salary" },
  { prefix: "/hub", origin: "hub" },
  { prefix: "/documents", origin: "documents" },
  { prefix: "/forms", origin: "forms" },
  { prefix: "/processes", origin: "lifecycle" },
  { prefix: "/reviews", origin: "reviews" },
  { prefix: "/reports", origin: "reports" },
  { prefix: "/automations", origin: "agents" },
  { prefix: "/tasks", origin: "tasks" },
  { prefix: "/inbox", origin: "inbox" },
  { prefix: "/settings", origin: "settings" },
];

const matches = (pathname: string, prefix: string) =>
  prefix.endsWith("/") ? pathname.startsWith(prefix) : pathname === prefix || pathname.startsWith(`${prefix}/`);

export const originOf = (pathname: string): ChatOrigin => ROUTES.find((route) => matches(pathname, route.prefix))?.origin ?? "home";

/** The Chat screen is all AI: no tab and no panel there. (The editor's canvas hides them by its frame mode.) */
export const isChatScreen = (pathname: string) => pathname === "/chat" || pathname.startsWith("/chat/");
