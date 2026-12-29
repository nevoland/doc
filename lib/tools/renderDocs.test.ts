import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

import { expect, test } from "vitest";

import { packageFileMap } from "../../tests/packageFileMap.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { renderDocs } from "./renderDocs.ts";

/**
 * Returns the text of each block tag of a page, such as `since: 1.0.0`.
 */
function tagTextList(html: string): string[] {
  return [
    ...html.matchAll(
      /<div class="tsd-tag-(\w+)">\s*<h4[^>]*>.*?<\/h4>\s*<p>(.*?)<\/p>/gs,
    ),
  ].map(([, name, text]) => `${name}: ${text}`);
}

test("renders the documentation with the versions that added and removed each export, keeping those written by hand", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    ...packageFileMap("package"),
    "lib/main.ts": `/** Returns foo. */
export function foo(): string {
  return "foo";
}

/**
 * Number of quxes.
 *
 * @since 0.9.0
 */
export const qux = 1;

/** A thing. */
export type Thing = { name: string };
`,
  });
  const out = join(await createTemporaryDirectory(), "doc");
  await renderDocs({
    directory,
    lifespan: {
      foo: { removed: "2.0.0", since: "1.0.0" },
      qux: { since: "1.0.0" },
    },
    logLevel: "Error",
    name: "package 1.1.0",
    out,
  });
  const fooPage = await readFile(join(out, "functions/foo.html"), "utf8");
  expect(fooPage).toContain("<title>foo | package 1.1.0</title>");
  expect(tagTextList(fooPage)).toEqual(["since: 1.0.0", "removed: 2.0.0"]);
  expect(
    tagTextList(await readFile(join(out, "variables/qux.html"), "utf8")),
  ).toEqual(["since: 0.9.0"]);
  expect(
    tagTextList(await readFile(join(out, "types/Thing.html"), "utf8")),
  ).toEqual([]);
});

test("adds the menu script to every page", async () => {
  const directory = await createTemporaryDirectory();
  const scriptDirectory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    ...packageFileMap("package"),
    "lib/main.ts": "/** Returns foo. */\nexport function foo(): void {}\n",
  });
  await writeFileMap(scriptDirectory, { "menu.js": "// Menu\n" });
  const out = join(await createTemporaryDirectory(), "doc");
  await renderDocs({
    directory,
    logLevel: "Error",
    menuScript: join(scriptDirectory, "menu.js"),
    name: "package",
    out,
  });
  expect(await readFile(join(out, "assets/custom.js"), "utf8")).toBe(
    "// Menu\n",
  );
  expect(await readFile(join(out, "functions/foo.html"), "utf8")).toContain(
    '<script defer src="../assets/custom.js">',
  );
});

test("throws when TypeDoc can't convert the package, leaving the output folder alone", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, packageFileMap("package"));
  const out = await createTemporaryDirectory();
  await expect(
    renderDocs({ directory, logLevel: "None", name: "package", out }),
  ).rejects.toThrow("TypeDoc could not convert package");
  expect(await readdir(out)).toEqual([]);
});
