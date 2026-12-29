import { expect, test } from "vitest";

import { createFixtureRepository } from "../../tests/createFixtureRepository.ts";
import { createTemporaryDirectory } from "./createTemporaryDirectory.ts";
import { listRevisionExports } from "./listRevisionExports.ts";

test("lists the top-level exports of a revision", async () => {
  const directory = await createTemporaryDirectory();
  await createFixtureRepository(directory);
  expect(await listRevisionExports(directory, "v1.1.0")).toEqual([
    "bar",
    "foo",
    "qux",
  ]);
  expect(await listRevisionExports(directory, "HEAD")).toEqual(["baz", "qux"]);
});
