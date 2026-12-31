import type { AuthBrand } from "@/components/modules/auth/layout";
import LoginContainer from "@/components/modules/auth/components/LoginContainer";
import type { PublicSso } from "@/api/modules/sso/ssoService";
import type { SharedProvider } from "@/models/identity";

/**
 * A company's own login page in the company's look — colour, logo, name — with the ways in its settings allow.
 * Server-rendered whole, so nothing repaints after the first frame.
 */
type Props = {
  brand: Extract<AuthBrand, { kind: "company" }>;
  sso: PublicSso | null;
  providers: SharedProvider[];
  returnTo: string;
  notice: "passwordChanged" | "loggedOut" | "codeOtherBrowser" | "codeExpired" | null;
  failure: { kind: "sso" } | { kind: "provider"; provider: SharedProvider } | null;
  /** "Log in to another one" — null while the root is closed (`config/rootSite.ts`), and then the line is not drawn. */
  changeCompanyHref: string | null;
};

export default function CompanyLoginScreen(props: Props) {
  return <LoginContainer {...props} />;
}
