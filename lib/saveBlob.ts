/** Hands a file made or fetched in the browser to the reader as a download. */
export function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  // Firefox starts a download only from a link that is in the page.
  document.body.appendChild(link);
  link.click();
  link.remove();
  // A moment later: some browsers read the address only after the click has returned.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
