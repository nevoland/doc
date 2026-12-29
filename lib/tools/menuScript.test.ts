import { expect, test } from "vitest";

import { menuScript } from "./menuScript.ts";

test("returns a script that calls the version menu with the target function", () => {
  const script = menuScript();
  expect(script).toMatch(/^\(function versionMenu\(/);
  expect(script).toContain("function menuTarget(");
  // It parses on its own
  expect(() => new Function(script)).not.toThrow();
});
