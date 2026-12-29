import { expect, test } from "vitest";

import type { HistoryEntry } from "../types.ts";
import { lifespanMap } from "./lifespanMap.ts";

function entry(version: string, nameList?: readonly string[]): HistoryEntry {
  return nameList === undefined ? { version } : { nameList, version };
}

test("gives the first tag of a reference added in a later tag", () => {
  const entryList = [
    entry("1.0.0", ["foo"]),
    entry("1.1.0", ["bar", "foo"]),
    entry("next", ["bar", "foo"]),
  ];
  expect(lifespanMap(entryList, 1)).toEqual({
    bar: { since: "1.1.0" },
    foo: { since: "1.0.0" },
  });
});

test("gives the tag that added back a removed reference", () => {
  const entryList = [
    entry("1.0.0", ["foo"]),
    entry("2.0.0", []),
    entry("2.1.0", ["foo"]),
    entry("next", ["foo"]),
  ];
  expect(lifespanMap(entryList, 2)).toEqual({ foo: { since: "2.1.0" } });
});

test("gives the first tag when the run starts at the first tag of the repository", () => {
  const entryList = [entry("0.1.0", ["foo"]), entry("0.2.0", ["foo"])];
  expect(lifespanMap(entryList, 1)).toEqual({ foo: { since: "0.1.0" } });
});

test("gives no first version when the run starts at the first tag with a TypeDoc configuration, after older tags", () => {
  const entryList = [
    entry("3.0.0"),
    entry("4.0.0", ["foo"]),
    entry("4.1.0", ["bar", "foo"]),
    entry("next", ["bar", "foo"]),
  ];
  expect(lifespanMap(entryList, 2)).toEqual({
    bar: { since: "4.1.0" },
    foo: {},
  });
});

test("gives the later major version that removed a reference", () => {
  const entryList = [
    entry("1.0.0", ["foo", "qux"]),
    entry("1.1.0", ["foo", "qux"]),
    entry("2.0.0", ["qux"]),
    entry("next", ["qux"]),
  ];
  expect(lifespanMap(entryList, 1)).toEqual({
    foo: { removed: "2.0.0", since: "1.0.0" },
    qux: { since: "1.0.0" },
  });
});

test("gives next for a reference that only the default branch removed", () => {
  const entryList = [entry("1.0.0", ["foo"]), entry("next", [])];
  expect(lifespanMap(entryList, 0)).toEqual({
    foo: { removed: "next", since: "1.0.0" },
  });
});

test("gives no removal when a later tag has unknown exports", () => {
  const entryList = [
    entry("1.0.0", ["foo"]),
    entry("2.0.0"),
    entry("next", []),
  ];
  expect(lifespanMap(entryList, 0)).toEqual({ foo: { since: "1.0.0" } });
});

test("gives next on next for a reference that no tag has", () => {
  const entryList = [entry("1.0.0", ["foo"]), entry("next", ["baz", "foo"])];
  expect(lifespanMap(entryList, 1)).toEqual({
    baz: { since: "next" },
    foo: { since: "1.0.0" },
  });
});

test("gives nothing for a version whose exports are unknown", () => {
  expect(lifespanMap([entry("1.0.0"), entry("next", ["foo"])], 0)).toEqual({});
});
