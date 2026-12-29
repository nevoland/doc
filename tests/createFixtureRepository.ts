import { mkdir } from "node:fs/promises";

import { git } from "./git.ts";
import { packageFileMap } from "./packageFileMap.ts";
import { writeFileMap } from "./writeFileMap.ts";

/**
 * Source of each export of the fixture, keyed by its name.
 */
const EXPORT_MAP: Record<string, string> = {
  bar: `/**
 * Returns bar.
 */
export function bar(): string {
  return "bar";
}
`,
  baz: `/**
 * Returns baz.
 */
export function baz(): string {
  return "baz";
}
`,
  foo: `/**
 * Returns foo.
 */
export function foo(): string {
  return "foo";
}
`,
  qux: `/**
 * Number of quxes.
 */
export const qux = 1;
`,
};

/**
 * Versions of the fixture, each with its exports and its tag, if any. The last one is the working tree.
 */
const VERSION_LIST: readonly {
  annotated?: boolean;
  nameList: readonly string[];
  tag?: string;
}[] = [
  { nameList: ["foo", "qux"], tag: "v1.0.0" },
  { nameList: ["bar", "foo", "qux"], tag: "v1.1.0" },
  { annotated: true, nameList: ["bar", "qux"], tag: "v2.0.0" },
  { nameList: ["baz", "qux"] },
];

/**
 * Creates a Git repository in `directory` with the versions of the fixture: `v1.0.0` exports `foo` and `qux`, `v1.1.0` adds `bar`, `v2.0.0`, an annotated tag, removes `foo`, and a later commit adds `baz` and removes `bar`. Its `origin` remote points to GitHub.
 */
export async function createFixtureRepository(
  directory: string,
): Promise<void> {
  await mkdir(directory, { recursive: true });
  git(directory, ["init", "--quiet", "--initial-branch=main"]);
  git(directory, [
    "remote",
    "add",
    "origin",
    "https://github.com/example/fixture.git",
  ]);
  await writeFileMap(directory, packageFileMap("fixture"));
  for (const { annotated, nameList, tag } of VERSION_LIST) {
    await writeFileMap(directory, {
      "lib/main.ts": nameList.map((name) => EXPORT_MAP[name]).join("\n"),
    });
    git(directory, ["add", "--all"]);
    git(directory, ["commit", "--quiet", "--message", tag ?? "Next"]);
    if (tag !== undefined) {
      git(
        directory,
        annotated === true
          ? ["tag", "--annotate", tag, "--message", tag]
          : ["tag", tag],
      );
    }
  }
}
