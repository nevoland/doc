import { expect, test } from "vitest";

import { parseOptions } from "./parseOptions.ts";

test("renders the working tree into doc by default", () => {
  expect(parseOptions([])).toEqual({
    help: false,
    out: "doc",
    version: false,
    versions: false,
  });
});

test("reads the options", () => {
  expect(parseOptions(["--versions", "--out", "public/doc"])).toEqual({
    help: false,
    out: "public/doc",
    version: false,
    versions: true,
  });
  expect(parseOptions(["-h"]).help).toBe(true);
  expect(parseOptions(["--version"]).version).toBe(true);
});

test("throws on an unknown option or an argument", () => {
  expect(() => parseOptions(["--bogus"])).toThrow(
    expect.objectContaining({ code: "ERR_PARSE_ARGS_UNKNOWN_OPTION" }),
  );
  expect(() => parseOptions(["doc"])).toThrow(
    expect.objectContaining({ code: "ERR_PARSE_ARGS_UNEXPECTED_POSITIONAL" }),
  );
});
