import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction/updateUserAction";
import { showActionError } from "@/lib/errors/errorToast";
import { aTask } from "@/test/fixtures/lifecycleProcess";
import { TaskDescription } from "./TaskDescription";

jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction/updateUserAction");
jest.mock("@/lib/errors/errorToast", () => ({ showActionError: jest.fn() }));
jest.mock("@/components/hooks/useReferenceOptions", () => ({
  useReferenceOptions: () => ({ options: [{ id: "o1", label: "Berlin" }, { id: "o2", label: "London" }], isLoading: false, isError: false }),
}));
jest.mock("./PersonMenu", () => ({ PersonMenu: () => null }));

const task = (over: Parameters<typeof aTask>[0] = {}) =>
  aTask({ processId: "p1", subject: { id: "anna", name: "Anna Miller" }, description: "Meet Anna at {office}. Bring {coffee}.", ...over });
const text = () => document.body.textContent;

describe("TaskDescription", () => {
  beforeEach(() => jest.mocked(updateUserAction).mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS }));

  it("saves the picked value on the person's profile and reads the task again", async () => {
    const onFilled = jest.fn();
    render(<p><TaskDescription task={task({ emptyFields: [{ name: "office", canFill: true }] })} onFilled={onFilled} /></p>);
    expect(text()).toBe("Meet Anna at Add office. Bring {coffee}.");

    fireEvent.keyDown(screen.getByRole("button", { name: "Add office" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "London" }));

    await waitFor(() => expect(onFilled).toHaveBeenCalledTimes(1));
    expect(updateUserAction).toHaveBeenCalledWith({ userId: "anna", officeId: "o2" });
  });

  it("says why a refused value was not saved, and reads nothing again", async () => {
    jest.mocked(updateUserAction).mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No" });
    const onFilled = jest.fn();
    render(<p><TaskDescription task={task({ emptyFields: [{ name: "office", canFill: true }] })} onFilled={onFilled} /></p>);
    fireEvent.keyDown(screen.getByRole("button", { name: "Add office" }), { key: "Enter" });
    fireEvent.click(await screen.findByRole("menuitem", { name: "Berlin" }));
    await waitFor(() => expect(showActionError).toHaveBeenCalled());
    expect(onFilled).not.toHaveBeenCalled();
  });

  it("is only grey words for a reader who may not set the field", () => {
    render(<p><TaskDescription task={task({ emptyFields: [{ name: "office", canFill: false }] })} onFilled={jest.fn()} /></p>);
    expect(text()).toBe("Meet Anna at no office yet. Bring {coffee}.");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("names a field the reader may not see without calling it empty", () => {
    render(<p><TaskDescription task={task({ emptyFields: [] })} onFilled={jest.fn()} /></p>);
    expect(text()).toBe("Meet Anna at Office. Bring {coffee}.");
  });

  it("leaves the braces of a task outside a process alone", () => {
    render(<p><TaskDescription task={task({ processId: null })} /></p>);
    expect(text()).toBe("Meet Anna at {office}. Bring {coffee}.");
  });
});
