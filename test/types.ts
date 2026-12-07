/**
 * The react-query options a hook hands to `useQuery` / `useMutation`, captured so a test can invoke its callbacks.
 * Every member is declared present to spare a non-null assertion at each call site; a missing one fails at runtime.
 * Arguments are `unknown`: tests assert on what a callback does, not on its signature.
 */
export type CapturedReactQueryOptions = {
  queryKey?: unknown;
  queryFn: (...args: unknown[]) => unknown;
  mutationFn: (...args: unknown[]) => unknown;
  onSuccess: (...args: unknown[]) => unknown;
  onError: (...args: unknown[]) => unknown;
};

/**
 * A test double that fills in only the fields the test cares about. Unlike `as any`, the fields you do write are
 * checked against the real type. `NoInfer` makes `T` come from where the result is used, not from the literal.
 */
export const partialMock = <T>(value: NoInfer<Partial<T>>): T => value as T;

/** The props a form test double reads. No index signature on purpose: an unlisted prop fails to compile. */
export type MockedFormProps = {
  isLoading?: boolean;
  submitText?: string;
  // Required, because the double itself invokes them to simulate the user finishing the form.
  onSubmitAction: (...args: unknown[]) => void;
  onCancelAction: () => void;
  onDirtyChangeAction?: (dirty: boolean) => void;
};
