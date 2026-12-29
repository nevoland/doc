/**
 * Returns the address of the page at `pageUrl`, from the version whose root is `versionRootUrl`, in the version whose root is `targetRootUrl`.
 *
 * It runs in the browser, inside the script of the version menu: it uses nothing but its arguments, so that it can be serialized on its own.
 */
export function menuTarget({
  pageUrl,
  targetRootUrl,
  versionRootUrl,
}: {
  pageUrl: string;
  targetRootUrl: string;
  versionRootUrl: string;
}): string {
  return pageUrl.startsWith(versionRootUrl)
    ? `${targetRootUrl}${pageUrl.slice(versionRootUrl.length)}`
    : targetRootUrl;
}
