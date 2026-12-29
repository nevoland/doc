import { expect, test } from "vitest";

import { errorMessage } from "./errorMessage.ts";

test("returns the message of an error, or the value as a string", () => {
  expect(errorMessage(new Error("Failed"))).toBe("Failed");
  expect(errorMessage("Failed")).toBe("Failed");
});
