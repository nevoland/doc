/**
 * Returns the summary of the command's usage.
 */
export function helpText(version: string): string {
  return `@nevoland/doc ${version}
Renders the documentation of a package with TypeDoc, from the options of its
typedoc.config.cjs that tell what to document: entryPoints,
entryPointStrategy, tsconfig, readme and the exclude options. Its other
options, such as plugins, are ignored. TypeScript's type checking is skipped.

Usage:
  doc [--out <folder>]
  doc --versions [--out <folder>]

Without --versions, renders the working tree of the current folder.

With --versions, renders the documentation site of the repository in the
current folder:
  - v<major>/: the highest stable tag (vX.Y.Z) of each major version, when it
    holds a typedoc.config.cjs. Each page shows the versions that added and
    removed its reference, computed from the exports of every tag
  - next/: the working tree
  - versions.json: the versions, which a menu on every page lists
  - index.html: forwards to the highest major version, or to next/
  - history.json: the exports of each tag
A major version is rendered again only when its tag, the versions that added
and removed its references, or the generator change. One that fails keeps its
previous render, with a warning. The run fails when next fails.

Options:
  --out <folder>    Folder to render into, doc by default
  --versions        Renders the documentation site
  -h, --help        Prints this summary
  --version         Prints the version
`;
}
