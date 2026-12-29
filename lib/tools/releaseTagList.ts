import { CONFIG_FILE } from "../constants.ts";
import type { ReleaseTag } from "../types.ts";
import { compareVersions } from "./compareVersions.ts";
import { runGit } from "./runGit.ts";
import { stableVersion } from "./stableVersion.ts";

/**
 * Returns the stable release tags of the repository in `directory`, such as `v2.3.0`, in semantic version order, telling which ones hold a TypeDoc configuration.
 */
export function releaseTagList(directory: string): ReleaseTag[] {
  const tagList = runGit(directory, [
    "for-each-ref",
    "--format=%(refname:strip=2) %(objectname) %(*objectname)",
    "refs/tags",
  ])
    .split("\n")
    .flatMap((line) => {
      const [name = "", objectName = "", commit = ""] = line.split(" ");
      const version = stableVersion(name);
      return version === undefined
        ? []
        : [
            {
              // A lightweight tag points to its commit, and an annotated one to a tag object that points to it
              commit: commit === "" ? objectName : commit,
              major: Number(version.split(".")[0]),
              name,
              version,
            },
          ];
    })
    .sort((a, b) => compareVersions(a.version, b.version));
  if (tagList.length === 0) {
    return [];
  }
  // A single call tells which tags hold the configuration: Git answers `missing` for the others
  const answerList = runGit(
    directory,
    ["cat-file", "--batch-check"],
    tagList.map(({ commit }) => `${commit}:${CONFIG_FILE}\n`).join(""),
  ).split("\n");
  return tagList.map((tag, index) => ({
    ...tag,
    documented: answerList[index]?.endsWith(" missing") === false,
  }));
}
