import * as React from "react";
import { render, screen } from "@testing-library/react";
import type { AccessCheck } from "@/models/access";

let held: AccessCheck;
jest.mock("next/navigation", () => ({ useParams: () => ({ key: "review-360" }) }));
jest.mock("@/components/auth/PageGate", () => ({
  PageGate: ({ anyOf, children }: { anyOf: AccessCheck[]; children: React.ReactNode }) =>
    anyOf.some((c) => c.resource === held.resource && c.action === held.action) ? <>{children}</> : <p>refused</p>,
}));
jest.mock("@/components/modules/settings/modules/templates", () => ({
  TemplatePreview: ({ templateKey }: { templateKey: string }) => <p>{templateKey}</p>,
}));

import TemplatePage from "./page";

describe("/settings/general/templates/[key]", () => {
  it("opens for somebody who may only edit review forms", () => {
    held = { resource: "REVIEWS.FORM", action: "EDIT" };
    render(<TemplatePage/>);
    expect(screen.getByText("review-360")).toBeInTheDocument();
  });

  it("stays closed to somebody who may only look at them", () => {
    held = { resource: "REVIEWS.FORM", action: "VIEW" };
    render(<TemplatePage/>);
    expect(screen.getByText("refused")).toBeInTheDocument();
  });
});
