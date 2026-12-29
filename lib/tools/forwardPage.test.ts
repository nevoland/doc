import { expect, test } from "vitest";

import { forwardPage } from "./forwardPage.ts";

test("refreshes to the given path, with a link for browsers that don't", () => {
  const page = forwardPage("v2/");
  expect(page).toContain('<meta http-equiv="refresh" content="0; url=v2/">');
  expect(page).toContain('<a href="v2/">');
});
