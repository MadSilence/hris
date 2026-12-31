import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TimeOffPolicyUnit } from "@/api/modules/timeOff/timeOffPolicies/dto";
import type { TimeOffAssignmentSameTypeDTO } from "@/api/modules/timeOff/timeOffPolicyAssignments/dto";
import { SwitchPolicyDialog } from "./SwitchPolicyDialog";

const emma: TimeOffAssignmentSameTypeDTO = {
  people: 1, person: { userId: "u1", firstName: "Emma", lastName: "Stone", preferredName: null }, policies: ["Annual leave"], left: 12, unit: TimeOffPolicyUnit.Days,
};
const several: TimeOffAssignmentSameTypeDTO = { ...emma, people: 3, person: null, left: null };
const open = (same: Partial<TimeOffAssignmentSameTypeDTO> = {}, over: Partial<React.ComponentProps<typeof SwitchPolicyDialog>> = {}) => {
  const onAnswer = jest.fn().mockResolvedValue(undefined);
  render(
    <SwitchPolicyDialog same={{ ...emma, ...same }} policy={{ name: "Senior leave", unlimitedQuota: false }} effectiveFrom="2027-02-01"
      onAnswerAction={onAnswer} onCloseAction={jest.fn()} {...over} />,
  );
  return onAnswer;
};
const switching = () => screen.getByRole("radio", { name: "Switch to the new policy" });
const keeping = () => screen.getByRole("radio", { name: "Keep both" });

describe("SwitchPolicyDialog", () => {
  it("names the person and both policies, and starts from switching", async () => {
    const onAnswer = open();
    expect(screen.getByRole("dialog", { name: "Emma already has Annual leave" })).toHaveAccessibleDescription("What should happen with the new policy, Senior leave?");
    expect(switching()).toBeChecked();
    expect(switching()).toHaveAccessibleDescription("The 12 days left come along");
    expect(keeping()).toHaveAccessibleDescription("Two balances. Emma picks one in each request");
    fireEvent.click(screen.getByRole("button", { name: "Switch" }));
    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(true));
  });

  it("keeps both when that is picked, and the button says so", async () => {
    const onAnswer = open();
    fireEvent.click(keeping());
    fireEvent.click(screen.getByRole("button", { name: "Keep both" }));
    await waitFor(() => expect(onAnswer).toHaveBeenCalledWith(false));
  });

  it.each([
    [{ left: 1 }, "The 1 day left comes along"],
    [{ left: 7.5, unit: TimeOffPolicyUnit.Hours }, "The 7.5 hours left come along"],
    [{ left: -3 }, "The balance of −3 days comes along"],
    [{ left: 0 }, /^It starts on .*2027$/],
    [{ left: null }, /^It starts on .*2027$/],
    [several, "Their days left come along"],
  ])("says what comes along: %j", (same, line) => {
    open(same);
    expect(switching()).toHaveAccessibleDescription(line);
  });

  it("counts several people, and promises no days to a policy without a limit", () => {
    open(several, { policy: { name: "Open leave", unlimitedQuota: true } });
    expect(screen.getByRole("dialog", { name: "3 people already have a policy of this kind" })).toBeInTheDocument();
    expect(switching()).toHaveAccessibleDescription(/^It starts on/);
    expect(keeping()).toHaveAccessibleDescription("Two balances. People pick one in each request");
  });

  it("speaks to the reader about their own", () => {
    open({}, { own: true });
    expect(screen.getByRole("dialog", { name: "You already have Annual leave" })).toBeInTheDocument();
    expect(keeping()).toHaveAccessibleDescription("Two balances. You pick one in each request");
  });

  it("stays with the choice when it could not", async () => {
    open({}, { onAnswerAction: jest.fn().mockRejectedValue(new Error("")) });
    fireEvent.click(keeping());
    fireEvent.click(screen.getByRole("button", { name: "Keep both" }));
    expect(await screen.findByText("We couldn’t assign Senior leave. Try again")).toBeInTheDocument();
    expect(keeping()).toBeChecked();
  });
});
