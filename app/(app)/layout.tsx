import { redirect } from "next/navigation";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import AppShell from "./AppShell";
import { CONNECT_OFFER } from "@/api/modules/provider";
import { hrisFirstRunService } from "@/api/modules/firstRun/services";
import { hrisApiCompanyService } from "@/api/modules/company/services";

/**
 * Inside a workspace the tab reads "Acme · noddo", and a page puts its own name in front: "Calendar · Acme ·
 * noddo". Without the company's name — a hiccup reading it — the product's name alone.
 */
export async function generateMetadata(): Promise<Metadata> {
  try {
    const { name } = await hrisApiCompanyService.getCompany();
    // `absolute`, not `default`: a default is itself run through the root layout's "%s · noddo" and doubles the suffix.
    if (name) return { title: { absolute: `${name} · noddo`, template: `%s · ${name} · noddo` } };
  } catch {
    // the root layout's "noddo" stands
  }
  return {};
}

/**
 * The gate in front of the signed-in app: the company is set up and this person welcomed. A server component, so
 * nothing is drawn and thrown away before a redirect. Routing, not a security check: every endpoint still answers for
 * itself, and a failure to reach the backend opens the gate rather than closing it.
 */
export default async function AppLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  const { setupNeeded, welcomeNeeded, connectOfferNeeded } = await hrisFirstRunService.getFirstRunState();

  // The company first: a person welcomed into a company with nothing in it would be asked to fill in
  // a profile whose departments and offices do not exist yet.
  if (setupNeeded) redirect("/setup");
  if (welcomeNeeded) redirect("/welcome");
  if (connectOfferNeeded) redirect(CONNECT_OFFER);

  // `modal` is the `@modal` slot: a news post opened from inside the app, drawn over the page under it.
  return (
    <AppShell>
      {children}
      {modal}
    </AppShell>
  );
}
