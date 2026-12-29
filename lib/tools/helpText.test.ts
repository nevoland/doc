import { expect, test } from "vitest";

import { helpText } from "./helpText.ts";

test("starts with the version and lists the options", () => {
  const text = helpText("1.2.3");
  expect(text).toMatch(/^@nevoland\/doc 1\.2\.3\n/);
  expect(text).toContain("--out <folder>");
  expect(text).toContain("--versions");
});
