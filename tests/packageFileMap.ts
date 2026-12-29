/**
 * Returns the files of a package named `name` that TypeDoc can document, without its sources: its `package.json`, an empty lock file, a `tsconfig.json` that includes `lib`, and a `typedoc.config.cjs` with `entryPointList`. The configuration also lists a plugin that isn't installed and an output folder, which the generator must ignore.
 */
export function packageFileMap(
  name: string,
  entryPointList: readonly string[] = ["lib/main.ts"],
): Record<string, string> {
  return {
    "package.json": `${JSON.stringify(
      { name, private: true, type: "module", version: "0.0.0" },
      null,
      2,
    )}\n`,
    "package-lock.json": `${JSON.stringify(
      {
        lockfileVersion: 3,
        name,
        packages: { "": { name, version: "0.0.0" } },
        requires: true,
        version: "0.0.0",
      },
      null,
      2,
    )}\n`,
    "tsconfig.json": `${JSON.stringify(
      {
        compilerOptions: {
          module: "nodenext",
          noEmit: true,
          strict: true,
          target: "es2022",
        },
        include: ["lib"],
      },
      null,
      2,
    )}\n`,
    "typedoc.config.cjs": `module.exports = {
  entryPoints: ${JSON.stringify(entryPointList)},
  out: "doc",
  plugin: ["typedoc-plugin-markdown"],
  readme: "none",
  tsconfig: "./tsconfig.json",
};
`,
  };
}
