import * as React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { ProvenanceMarker } from "./ProvenanceMarker";
import { ActionStatus } from "@/components/models/ActionStatus";
import { returnToRuleAction } from "@/components/modules/automations/actions/automationActions";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import type { AssignmentProvenance } from "@/models/automations";

jest.mock("@/components/modules/automations/actions/automationActions");
jest.mock("@/lib/errors/errorToast", () => ({ showError: jest.fn(), showSuccess: jest.fn() }));

const fromRule: AssignmentProvenance = {
  assignableType: "TEAM",
  assignableId: "team-1",
  assignableName: "Platform",
  origin: "RULE",
  rule: { id: "r1", name: "Engineers join Platform" },
  since: "2026-06-01T08:00:00Z",
  overriddenRule: null,
};

const handOverride: AssignmentProvenance = {
  assignableType: "OFFICE",
  assignableId: "munich",
  assignableName: "Munich",
  origin: "HAND",
  rule: null,
  since: null,
  overriddenRule: { id: "r2", name: "Sales sit in Berlin" },
};

const renderMarker = (props: Partial<React.ComponentProps<typeof ProvenanceMarker>>) =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}>
      <ProvenanceMarker userId="u1" fieldId="sys:team" provenance={[fromRule, handOverride]} canEdit {...props} />
    </QueryClientProvider>,
  );

describe("ProvenanceMarker", () => {
  it("names the rule a value came from", () => {
    renderMarker({ fieldId: "sys:team", canEdit: false });

    expect(screen.getByTestId("provenance-sys:team")).toHaveTextContent("From rule: Engineers join Platform");
  });

  it("draws nothing for a plain hand value", () => {
    renderMarker({ fieldId: "sys:team", provenance: [{ ...fromRule, assignableType: "TEAM", origin: "HAND", rule: null }] });

    expect(screen.queryByTestId("provenance-sys:team")).not.toBeInTheDocument();
  });

  it("shows a hand value that holds a rule off, with Return to rule, to an editor only", () => {
    const { unmount } = renderMarker({ fieldId: "sys:office", canEdit: false });
    expect(screen.queryByRole("button", { name: "Return to rule" })).not.toBeInTheDocument();
    unmount();

    renderMarker({ fieldId: "sys:office", canEdit: true });
    expect(screen.getByTestId("provenance-sys:office")).toHaveTextContent("Set by hand — the rule “Sales sit in Berlin” would set something else.");
    expect(screen.getByRole("button", { name: "Return to rule" })).toBeInTheDocument();
  });

  it("returns the value to the rule and tells the profile to read the person again", async () => {
    (returnToRuleAction as jest.Mock).mockResolvedValue({ status: ActionStatus.SUCCESS, data: [] });
    const onReturned = jest.fn();
    renderMarker({ fieldId: "sys:office", onReturned });

    fireEvent.click(screen.getByRole("button", { name: "Return to rule" }));

    await waitFor(() => expect(onReturned).toHaveBeenCalled());
    expect(returnToRuleAction).toHaveBeenCalledWith({ userId: "u1", assignableType: "OFFICE", assignableId: null });
    expect(showSuccess).toHaveBeenCalledWith("Returned to the rule “Sales sit in Berlin”");
  });

  it("draws nothing on the holiday calendar — where it comes from is the field's own to say", () => {
    renderMarker({
      fieldId: "sys:calendar",
      provenance: [
        { ...fromRule, assignableType: "PUBLIC_HOLIDAY_CALENDAR", assignableId: "cal-de", assignableName: "Germany 2026" },
        { ...handOverride, assignableType: "PUBLIC_HOLIDAY_CALENDAR", assignableId: "cal-ie", assignableName: "Ireland 2026" },
      ],
    });

    expect(screen.queryByTestId("provenance-sys:calendar")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Return to rule" })).not.toBeInTheDocument();
  });

  it("shows a refusal on the card", async () => {
    (returnToRuleAction as jest.Mock).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No enabled automation sets this for this person, so there is no rule to return to." });
    renderMarker({ fieldId: "sys:office" });

    fireEvent.click(screen.getByRole("button", { name: "Return to rule" }));

    await waitFor(() => expect(showError).toHaveBeenCalled());
  });
});
