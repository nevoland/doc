# @nevoland/doc

📚 Renders the documentation of every major version of a package with TypeDoc, for its demo site.

Projects made from [foundation](https://github.com/nevoland/foundation) document their API with doc comments. `@nevoland/doc` renders that documentation with [TypeDoc](https://typedoc.org), so that nothing generated gets committed: locally from the working tree, and, when the demo deploys, as a site that holds the latest release of each major version and `next`, the default branch, with a menu on every page to switch between them. Each page also shows the version that added its reference, and the one that removed it, computed from the tags.

## Usage

To render the documentation of the working tree into `doc/`, run in the folder of the package:

```bash
npx --yes @nevoland/doc@1
```

To render the documentation site of the repository, such as into the `doc/` folder of a demo, run in a clone that has its tags:

```bash
npx --yes @nevoland/doc@1 --versions --out public/doc
```

`npx --yes @nevoland/doc@1 --help` prints a summary of the usage, and `--version` the version.

### Options

- `--out <folder>`: Folder to render into, `doc` by default.
- `--versions`: Renders the documentation site, instead of the working tree alone.
- `--help`, `-h`: Prints a summary of the usage.
- `--version`: Prints the version.

### What gets rendered

The documentation follows the `typedoc.config.cjs` file of the package, but only the options that tell what to document: `entryPoints`, `entryPointStrategy`, `tsconfig`, which defaults to `tsconfig.json`, `readme`, which defaults to `README.md` when it exists, and the `exclude` options, such as `excludeNotDocumented`. The generator sets the other options, and ignores those of the file, such as `plugin` and `out`, so that older tags render with today's TypeDoc. It skips TypeScript's type checking, since TypeDoc's TypeScript may not know everything that the project's own does: `npm run lint` checks the types.

## Documentation site

With `--versions`, the output folder holds:

- `vN/`: the latest release of each major version, such as `v2/` for `v2.3.0`, `v0/` gathering the `0.x` versions
- `next/`: the working tree
- `versions.json`: the list of these versions, which the menu of every page reads
- `index.html`: forwards to the highest major version, or to `next/` when no release has documentation
- `history.json`: the exports of each tag, for the versions that added and removed each reference

### Which versions get rendered

1. The stable tags of the repository, `vX.Y.Z`, are kept, leaving out prereleases.
2. The highest tag of each major version is picked, by semantic version order: `1.10.0` comes after `1.9.2`, and a `2.1.4` maintenance release made after `2.3.0` doesn't replace it.
3. A major version whose highest tag holds no `typedoc.config.cjs` is left out, such as the major versions that predate the documentation of a package.

Each version is rendered from its tag, extracted into a temporary folder, with its dependencies installed by `npm ci --ignore-scripts`, so that the types it imports resolve. Its sources link to the tag on GitHub. A major version is rendered again only when its tag, the versions that added and removed its references, or the generator change: the others keep their folder, which records what it was made from in `.manifest.json`. A version that fails to render keeps its previous render, if any, with a warning, printed as an annotation in GitHub Actions. The run fails when `next` fails, since it shows the code that the next release will publish.

### Version menu

A menu after the title of every page lists the versions of `versions.json`, such as "v2 (2.3.0)", with the version of the page selected. Choosing another version opens the same page in it when that page exists there, and its start page otherwise. Since the list is read when the page loads, the pages of a version rendered earlier also list the versions released after it. Without `versions.json`, such as in a local build, the menu doesn't show.

### Versions that added and removed each reference

Each top-level reference, such as a function, a constant, a type or a class, shows two blocks on its page:

- **Since**: the version that added it, as the first tag of its uninterrupted run up to the rendered version. A reference removed in `2.0.0` and added back in `2.1.0` shows `2.1.0` on the pages of `v2`. On `next`, a reference that no release has shows `next`.
- **Removed**: the first later version that no longer has it, typically a major version with breaking changes, or `next` when only the default branch dropped it.

Nobody writes them: they come from the exports of every documented tag, which TypeDoc lists, without installing dependencies, and `history.json` keeps, so that each run only lists the new tags. A `@since` tag written in a comment is kept as it is. When a version can't tell, the block is left out: a reference already in the first tag that holds a `typedoc.config.cjs`, when older tags exist, has no "Since", since it may predate it. So do the exports that come from a dependency, which can't be listed without installing it. Members and parameters, such as a property added to an existing type, get neither.

### Deploying with the demo

The documentation site goes in the demo, rendered after it, since Vite empties its output folder, and with the cache of the previous deployment, so that only `next` gets rendered most of the time. The checkout needs the tags:

```yaml
- name: Check out repository
  uses: actions/checkout@v7
  with:
    fetch-depth: 0
# Steps that build the demo into public/
- name: Restore documentation
  uses: actions/cache@v6
  with:
    path: public/doc
    key: doc-${{ github.run_id }}
    restore-keys: doc-
- name: Build documentation
  run: npx --yes @nevoland/doc@1 --versions --out public/doc
```

Each run restores the latest cache and saves a new one: the manifests decide what gets rendered again, so the key doesn't need to know the tags. Since a deployment that a push to the default branch starts may run before the release of that push creates its tag, the release workflow starts the deployment again once the tag exists, as [foundation](https://github.com/nevoland/foundation) does.

## Library

The package also exports the functions of the command from its main entry point, an ES module, such as `renderSite`, which renders the documentation site, and `lifespanMap`, which computes the versions that added and removed each export:

```js
import { createReporter, renderSite } from "@nevoland/doc";

await renderSite({
  directory: process.cwd(),
  out: "public/doc",
  reporter: createReporter(),
});
```

## Repository variables

The workflows read these variables:

- `BOT_CLIENT_ID`: Client identifier of the `nevoland` GitHub App, stored with its `BOT_PRIVATE_KEY` secret by `setup-github --bots` (see [Bots](https://github.com/nevoland/setup-github#bots)). Without it, Dependabot updates don't merge on their own, and "Update Node" doesn't run.
  Releases then use the workflow's token.
- `PACKAGE_REGISTRY`: Address of the registry that releases publish the package to: `https://registry.npmjs.org` for npm, or `https://npm.pkg.github.com` for GitHub Packages, which needs the package name scoped to the owner (`@nevoland/doc`). Without it, [releases](CONTRIBUTING.md#automatic-release) are off. Releases to npm also need the `NPM_TOKEN` secret, unless "Publish release" is a trusted publisher of the package (see [Repository setup](CONTRIBUTING.md#repository-setup)).

Apart from the credentials of bots, the repository variables come from the [`variables`](https://github.com/nevoland/setup-github#repository-settings) of `.github/repository-settings.json`: `npm run setup:github` sets them, and deletes the ones that the file doesn't list.

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) describes how to set up and test this project, and the conventions its code follows.
