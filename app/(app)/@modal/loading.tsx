/**
 * The `@modal` slot draws nothing while its page is on the way: the post dialog shows its own wait (nothing, the ring,
 * the skeleton — company-hub-post-dialog N4), and the shell's page skeleton must not appear under the page one is on.
 */
export default function ModalLoading() {
  return null;
}
