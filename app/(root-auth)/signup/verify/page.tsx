import { redirect } from "next/navigation";

/**
 * `<root>/signup/verify` — "Check your email". The address being proved lives in the page, never in the URL, so
 * opening this address on its own (a reload, a bookmark) starts the sign-up again.
 */
export default function SignupVerifyPage(): never {
  redirect("/signup");
}
