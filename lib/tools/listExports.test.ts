import { expect, test } from "vitest";

import { packageFileMap } from "../../tests/packageFileMap.ts";
import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { listExports } from "./listExports.ts";

test("lists the top-level exports, without installing dependencies", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    ...packageFileMap("package"),
    "lib/main.ts": `import type { Missing } from "missing-package";

/** Returns foo. */
export function foo(value: Missing): Missing {
  return value;
}

/** Number of quxes. */
export const qux = 1;

/** A thing. */
export type Thing = { name: string };

export { foo as bar };
`,
  });
  expect(await listExports(directory)).toEqual(["Thing", "bar", "foo", "qux"]);
});

test("prefixes the exports of each entry point with the name of its module", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    ...packageFileMap("package", ["lib/client.ts", "lib/server.ts"]),
    "lib/client.ts": "/** Renders. */\nexport function render(): void {}\n",
    "lib/server.ts": "/** Serves. */\nexport function serve(): void {}\n",
  });
  expect(await listExports(directory)).toEqual([
    "client/render",
    "server/serve",
  ]);
});

test("throws when TypeDoc can't convert the package", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, packageFileMap("package"));
  await expect(listExports(directory)).rejects.toThrow(
    "TypeDoc could not convert it",
  );
});
