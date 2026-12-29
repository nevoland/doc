import { expect, test } from "vitest";

import { writeFileMap } from "../../tests/writeFileMap.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { readTypeDocConfig } from "./readTypeDocConfig.ts";

test("reads the options of typedoc.config.cjs", async () => {
  const directory = await createTemporaryDirectory();
  await writeFileMap(directory, {
    "typedoc.config.cjs":
      'module.exports = { entryPoints: ["lib/main.ts"] };\n',
  });
  expect(readTypeDocConfig(directory)).toEqual({
    entryPoints: ["lib/main.ts"],
  });
});

test("throws without typedoc.config.cjs", async () => {
  const directory = await createTemporaryDirectory();
  expect(() => readTypeDocConfig(directory)).toThrow(/Cannot find module/);
});
