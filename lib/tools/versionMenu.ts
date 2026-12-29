import type { VersionEntry } from "../types.ts";
import type { menuTarget } from "./menuTarget.ts";

/**
 * Adds a menu of the versions that `versions.json` lists to the toolbar of a TypeDoc page, after its title, with the version of the page selected. Choosing a version opens the same page in it, as `target` gives it, when that page exists there, and the start page of that version otherwise. Without `versions.json`, such as in a local build, the page stays as it is.
 *
 * It runs in the browser, from the script that `menuScript` returns: it uses nothing but its argument and the page, so that it can be serialized on its own.
 */
export function versionMenu(target: typeof menuTarget): void {
  // TypeDoc gives the path from the page to the root of its version
  const versionRootUrl = new URL(
    document.documentElement.dataset.base ?? "./",
    location.href,
  ).href;
  const rootUrl = new URL("../", versionRootUrl).href;
  const title = document.querySelector<HTMLElement>(
    ".tsd-toolbar-contents > .title",
  );
  if (title == null) {
    return;
  }
  fetch(new URL("versions.json", rootUrl))
    .then((response) => (response.ok ? response.json() : []))
    .then((entryList: VersionEntry[]) => {
      if (!Array.isArray(entryList) || entryList.length === 0) {
        return;
      }
      const menu = document.createElement("select");
      menu.setAttribute("aria-label", "Version");
      Object.assign(menu.style, {
        background: "var(--color-background)",
        border: "1px solid var(--color-accent)",
        borderRadius: "0.25rem",
        color: "var(--color-text)",
        font: "inherit",
        margin: "0 auto 0 0.75rem",
        padding: "0.125rem 0.25rem",
      });
      menu.append(
        ...entryList.map(({ name, path, version }) => {
          const option = document.createElement("option");
          option.value = path;
          option.textContent =
            version === undefined ? name : `${name} (${version})`;
          option.selected = new URL(path, rootUrl).href === versionRootUrl;
          return option;
        }),
      );
      menu.addEventListener("change", () => {
        const targetRootUrl = new URL(menu.value, rootUrl).href;
        const pageUrl = target({
          pageUrl: location.href,
          targetRootUrl,
          versionRootUrl,
        });
        fetch(pageUrl, { method: "HEAD" })
          .then(
            (response) => (response.ok ? pageUrl : targetRootUrl),
            () => targetRootUrl,
          )
          .then((url) => {
            location.href = url;
          });
      });
      // The menu takes the space that pushes the other controls to the right, which TypeDoc gives to the title
      title.style.marginRight = "0";
      title.after(menu);
    })
    .catch(() => undefined);
}
