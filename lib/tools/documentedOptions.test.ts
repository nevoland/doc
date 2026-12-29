import { expect, test } from "vitest";

import { documentedOptions } from "./documentedOptions.ts";

test("keeps the options that tell what to document, with absolute paths", () => {
  expect(
    documentedOptions(
      {
        entryPoints: ["lib/main.ts"],
        entryPointStrategy: "resolve",
        exclude: ["**/*.test.ts", "!lib/kept.test.ts"],
        excludeExternals: true,
        excludeNotDocumented: false,
        hideGenerator: true,
        out: "doc",
        plugin: ["typedoc-plugin-markdown"],
        readme: "README.md",
        tsconfig: "./tsconfig.package.json",
      },
      "/repository",
    ),
  ).toEqual({
    entryPoints: ["/repository/lib/main.ts"],
    entryPointStrategy: "resolve",
    exclude: ["/repository/**/*.test.ts", "!/repository/lib/kept.test.ts"],
    excludeExternals: true,
    excludeNotDocumented: false,
    readme: "/repository/README.md",
    tsconfig: "/repository/tsconfig.package.json",
  });
});

test("takes the tsconfig.json of the folder by default, and keeps a readme of none", () => {
  expect(
    documentedOptions(
      { entryPoints: "lib/main.ts", readme: "none" },
      "/repository",
    ),
  ).toEqual({
    entryPoints: ["/repository/lib/main.ts"],
    readme: "none",
    tsconfig: "/repository/tsconfig.json",
  });
});
