import { notFound } from "next/navigation";

/** An address no page answers at, inside the shell: without this route Next draws the root's not-found and the menu goes. */
export default function UnknownAddress() {
  notFound();
}
