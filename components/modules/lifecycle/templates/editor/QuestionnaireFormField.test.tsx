import { render, screen } from "@testing-library/react";
import { useForm, useForms } from "@/components/modules/forms/hooks";
import { QuestionnaireFormField } from "./QuestionnaireFormField";

jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/forms/hooks", () => ({ useForm: jest.fn(), useForms: jest.fn() }));
jest.mock("@/components/modules/forms/shared", () => ({
  FormIconTile: () => null,
  FormPreviewCard: () => null,
  newFormHref: () => "",
  useFormPlace: () => null,
  useFormTitle: () => (name: string) => name,
  useNewFormPicked: () => undefined,
}));

const form = (over: object) => ({ id: "f1", name: "Welcome survey", look: { colour: "sage", icon: "HEART" }, archivedAt: null, ...over });
const field = () => render(<QuestionnaireFormField idPrefix="t" formId="f1" onChange={jest.fn()} />);

describe("QuestionnaireFormField", () => {
  it("says that a process starts without the task while its form is archived", () => {
    jest.mocked(useForms).mockReturnValue({ data: [], isLoading: false } as never);
    jest.mocked(useForm).mockReturnValue({ data: form({ archivedAt: "2026-12-01T00:00:00Z" }) } as never);
    field();
    expect(screen.getByText(/New processes start without this task/)).toBeInTheDocument();
  });

  it("says nothing about an active form, nor about the template's own copy", () => {
    jest.mocked(useForms).mockReturnValue({ data: [form({})], isLoading: false } as never);
    jest.mocked(useForm).mockReturnValue({ data: undefined } as never);
    const { unmount } = field();
    expect(screen.queryByText(/New processes start without/)).toBeNull();
    unmount();

    jest.mocked(useForms).mockReturnValue({ data: [], isLoading: false } as never);
    jest.mocked(useForm).mockReturnValue({ data: form({}) } as never);
    field();
    expect(screen.queryByText(/New processes start without/)).toBeNull();
  });
});
