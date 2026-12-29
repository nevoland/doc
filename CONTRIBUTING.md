# Contributing

This document describes how to set up and test this project, along with the structure and conventions that keep its code simple, readable and scalable.

## Setup

- `nvm install`
- `npm install`
- Install the Oxc extension in your editor to format and fix files on save: the recommended extensions in VS Code, or [Oxc](https://zed.dev/extensions/oxc) in Zed

## Project structure

Each function and each type has its own file, named after it, in `lib/tools/` or `lib/types/`: `lib/tools/versionList.ts` exports the `versionList` function, and `lib/types/Manifest.ts` the `Manifest` type.

The `tools/` and `types/` folders each have a module with the same name next to them, `lib/tools.ts` and `lib/types.ts`, which exports everything from their files. Modules outside a folder import from its module, such as `import { renderSite } from "./tools.ts"` or `import type { Manifest } from "../types.ts"`, while the files of a folder import each other directly. [vite-plugin-module-list](https://github.com/nevoland/vite-plugin-module-list) generates these modules, as set up in `vite.config.ts`, each time Vitest runs, as with `npm test` or `npm run dev:test`, or with `npx vite-plugin-module-list`: commit them with the files they list, but do not edit them.

- `lib/`: the code of the package
  - `main.ts`: the entry point of the package, which exports everything from `types.ts`, `constants.ts` and `tools.ts`
  - `cli.ts`: the `doc` command, which parses its options and runs `renderDocs` or `renderSite`
  - `constants.ts`: the constants, all in one file, such as the name of the TypeDoc configuration
  - `tools/`: functions, one per file, with their tests next to them. `versionMenu.ts` runs in the browser: `menuScript.ts` serializes it, along with `menuTarget.ts`, into the script that TypeDoc loads on every page, so it uses nothing but its argument and the page
  - `types/`: types, one per file
- `tests/`: the [browser tests](#browser-tests), along with the helpers that they share with the unit tests, such as `createFixtureRepository.ts`, which creates a Git repository with a few tagged versions
- `doc/`: the API documentation, which `npm run build:doc` renders with the command itself, `node lib/cli.ts`. It is not committed

`npm run build:lib` builds the package into `dist/`, as `npm install` does, with `tsconfig.package.json`, which leaves the tests out, and without checking its types: `npm run lint` checks them, with `tsconfig.json`, which also covers the tests and configuration files, and with `tsconfig.package.json`. `dist/` is not committed.

The package depends on exact versions of `typedoc` and of `typescript`, which TypeDoc runs: TypeDoc supports a range of TypeScript versions that may not include the latest one, so update them together.

To add another kind of export, create its folder and add a `moduleList` entry for it in `vite.config.ts`, then export it from `lib/main.ts`.

Modules outside `lib/` import the library from the `#lib` alias, set in the `imports` of `package.json`:

```ts
import type { Reporter } from "#lib";
```

Relative imports keep their extension, as Oxlint requires: `.ts`, since Node runs the `.ts` files directly, as with `node lib/cli.ts`, while the build rewrites them to `.js` in `dist/`.

## Naming conventions

Variables, functions, components and types are named with whole words, such as `request` and `response` rather than `req` and `res`, apart from `props` and `id`. Oxlint also rejects names shorter than three characters, except a few such as `i` and `x`.

The parts of a name come in this order:

1. Action, for functions
2. Entity
3. Property of the entity (optional)
4. Collection suffix: none for a single value, `List` for an array, `Map` for a record

Examples:

- `formatUserName`: `format` (action) + `User` (entity) + `Name` (property)
- `USER_ROLE_LIST`: `USER` (entity) + `ROLE` (property) + `LIST` (suffix)

The entity is always in singular, so that searching for it finds every related name, even for collections: `userList`, not `users`. The collection suffix applies to everything that holds or returns an array or a record (`Record<string, …>`): variables, constants, functions and types.

### Files

- A module is named exactly like what it exports, case included: `add.ts`, `Text.tsx`, `USER_ROLE_LIST.ts`.
- A test file adds `.test` before the extension of the module it tests: `add.test.ts`.
- Other files and folders, such as entry points and scripts, are in lowercase, with words separated by dashes: `main.ts`, `scripts/check-dist.js`.

### Functions

Function names are in camelCase, and usually start with a verb followed by what they act on: `formatJson`, `observeDarkMode`. A function that converts a value into another is named after the value it returns, followed by `From` and the value it takes: `dateFromTimestamp`. Hooks start with `use`: `useDarkMode`.

### Constants

Constant names are in uppercase snake case: `USER_ROLE_LIST`, `USER_ROLE_LABEL_MAP`.

### Types

Type names are in PascalCase, and start with the entity they relate to, followed by parts from the most general to the most specific: `User`, `UserList`, `UserRole`.

### NPM scripts

NPM scripts are named after what they do, followed by their target and variant when they have one, separated by colons: `build:lib`, `test:unit:coverage`, `lint:fix`. Those that run one kind of tests are named `test:<kind>`, such as `test:unit` and its `test:unit:coverage` variant, and `test:browser`. `npm test` runs `lint`, `format` and `test:unit:coverage` with `npm run`, rather than repeating their commands. The [browser tests](#browser-tests) run on their own.

## Tests

The "Checks" workflow runs `npm test` (lint, format check and unit tests with coverage) and `npm run build:doc` in its "Lint and unit tests" job, and the [browser tests](#browser-tests) in its "Browser tests" job. It runs when a pull request is opened, on every push to it, and in the merge queue of `main`, on the pull request combined with `main` and the pull requests queued before it (see [Repository setup](#repository-setup)). A new push cancels the run still in progress for the same pull request. When the pull request only changes files that the checks don't read, such as Markdown files, `.vscode/`, `.zed/` or workflows other than its own (listed in `.github/actions/changes/action.yml`), it passes at once without testing. To run it again, use "Re-run all jobs" on its run or in the pull request's Checks tab.

### Unit tests

Unit tests run with [Vitest](https://vitest.dev), set up in the `test` section of `vite.config.ts`:

- `npm run test:unit` runs them once.
- `npm run dev:test` runs them on each change. It updates their snapshots, as the Vitest extension recommended for VS Code also does: review snapshot changes before committing them.

A test file sits next to the module it tests, such as `lib/tools/versionList.test.ts`. Tests are declared with `test` at the root of the file: `describe` and `it` are not used, since the file already groups its tests, and each test name reads as a statement on its own, such as `test("orders by semantic version, not as text", …)`. Tests that need a repository create one with the helpers of `tests/`, in a temporary folder, with the Git identity that `vite.config.ts` sets.

> [!IMPORTANT]
> Unit tests run in Node and never simulate a browser: no `jsdom` or `happy-dom` environment, neither in the configuration nor through a `// @vitest-environment` comment. In test files, Oxlint rejects any environment comment, along with imports of `jsdom`, `happy-dom` and similar packages. A simulated DOM is incomplete and differs from real browsers. Keep the logic that does not need a browser in tools, where unit tests can cover it, and check the rest with the browser tests.

### Browser tests

Browser tests run with [Playwright](https://playwright.dev) in Chromium, whose build must be installed once with `npx playwright install chromium`. `npm run test:browser` creates the fixture repository of `tests/createFixtureRepository.ts`, renders its documentation site with `node lib/cli.ts --versions`, serves it under `/doc/` on port 5193 with `tests/serveFixture.ts`, then runs the specs of `tests/`, which check the forwarding page, the version menu, and the versions that added and removed each reference.

### Coverage

`npm run test:unit:coverage` measures the line, function, branch and statement coverage of the code, and fails when one falls below its threshold in `vite.config.ts`. When coverage improves, it raises those thresholds: commit them with your change. The goal is 80%. When a change has to lower coverage, such as user interface code that only browser tests can check, lower the thresholds in the same pull request.

## Automatic release

Each pull request merged into `main`, into a maintenance branch such as `1.x` or `1.2.x`, or into a prerelease branch such as `2.0.0-beta`, publishes a new version of the package with [Release from pull request](https://github.com/nevoland/action-release-from-pull-request):

- The pull request title, such as `feat: Add a feature`, sets the version bump: `feat` releases a minor version, `fix` and `perf` a patch version, and `!` after the type (`feat!:`) a major version. Other types, such as `docs`, `chore` or `ci`, release nothing, as with the updates of [dependencies](#dependencies).
- The `# Release notes` section of the pull request description becomes the notes of the GitHub release, on the `vX.Y.Z` tag of the version. Writing `BREAKING CHANGE` in it releases a major version.
- The "Check release" workflow checks the title and release notes of each pull request, and shows in its summary whether merging releases a major, minor or patch version. In the merge queue, it passes without checking them again. The "Publish release" workflow releases on each push: it builds and publishes the package, and runs no tests, since the merge queue of `main`, or the up-to-date requirement of maintenance and prerelease branches, tested each commit as it lands (see [Repository setup](#repository-setup)).
- Each release bumps the highest `vX.Y.Z` tag reachable from its commit. Once `npm run setup:github` has run, only admins and the `nevoland` app can create, move or delete `v*` tags, so "Publish release" creates them with the app's token.

The [package.json](./package.json) stays at version `0.0.0` and flagged `private`. The workflow sets the version and removes the `private` flag at release time only, so the package is never mistakenly published by hand. Releases need a one-time setup: see [Repository setup](#repository-setup).

To fix an older version, have an admin create a maintenance branch from its tag (`git switch --create 1.x v1.4.2`, then push it), and open pull requests against it: the `maintenance` ruleset and the others that cover `X.x` and `X.Y.x` branches let only admins create or delete them. A pull request into such a branch merges only when it is up to date with it: use "Update branch" when it falls behind. Its versions are published with the `release-1.x` dist-tag, so `latest` keeps pointing to the newest version.

To prepare a new version, have an admin create a prerelease branch from `main`, named after that version and a channel, `alpha`, `beta` or `rc`, such as `2.0.0-beta`, and open pull requests against it: the same rulesets cover it, and it has the same up-to-date requirement. Each merge that releases publishes the next prerelease of that version, such as `2.0.0-beta.3`, with the dist-tag of its channel, such as `beta`. To move to another channel, an admin renames the branch on GitHub, such as to `2.0.0-rc`. To ship, merge a pull request from the branch into `main`, titled for example `chore: release 2.0.0`: it releases `2.0.0` with the `latest` dist-tag. [Preparing a new version](https://github.com/nevoland/action-release-from-pull-request#preparing-a-new-version) describes the rules that the checks enforce, such as one version per channel at a time.

## Dependencies

Dependabot looks every week for versions released at least 3 days earlier (its default), and opens pull requests: for npm, one with every minor and patch update and one per major update; for GitHub Actions, one with every update. Security updates skip the wait. The "Update Node" workflow checks every day for a newer Node long-term support release, and opens a pull request that moves `.nvmrc` to it, along with `@types/node` when the major changes. These pull requests join the merge queue on their own once the required checks pass, without the approval that other pull requests need.

- To skip an update, close its pull request: Dependabot skips that version, and "Update Node" waits for the next release. Closing a grouped pull request skips nothing: comment `@dependabot ignore <dependency>` on it instead, optionally followed by `major version`, `minor version` or `patch version`.
- To take an update over, push to its pull request: it still merges on its own once the checks pass, without approval.
- To retry an update, use "Re-run failed jobs" on its failed run, or comment `@dependabot recreate` on a Dependabot pull request.

Nobody gets notified when the checks of an automated pull request fail, since a bot started them: look at the open pull requests now and then, as Dependabot also pauses itself when its pull requests stay untouched for 90 days.

Nothing merges on its own until the `nevoland` GitHub App exists (see [Repository setup](#repository-setup)) and `npm run setup:github` has run. The `nevoland` app can write code and workflow files in every repository it is installed on, and, in those whose rulesets let it bypass them, merge without approval and create, move or delete `v*` tags. In an organization, every repository's workflows can read the app's private key, so anyone who can push a workflow to one of them can do the same.

## Repository setup

Run `npm run setup:github`, as a repository admin, once per repository and after each change to the JSON files of `.github`. It runs [setup-github](https://github.com/nevoland/setup-github), which makes the repository match them: it prints each change, skips what already matches, and deletes the rulesets that have no file in `.github/rulesets`, including those added on github.com. It uses the token of the [GitHub CLI](https://cli.github.com), unless `GH_TOKEN` or `GITHUB_TOKEN` is set (see [Access](https://github.com/nevoland/setup-github#access)).

`.github/rulesets` holds these rulesets, which admins can bypass:

- `main` covers the default branch. It requires the "Lint and unit tests" and "Browser tests" checks and a merge queue, blocks force pushes, and lets only admins create or delete the branch. "Merge when ready" adds an approved pull request to the queue, which squash merges it once the required checks pass on the pull request combined with `main` and the pull requests queued before it, up to five at a time. The workflows behind these checks also run on `merge_group` events for this, and a check that reports nothing within 60 minutes counts as failed. GitHub offers merge queues to public repositories owned by an organization, and to private ones on GitHub Enterprise Cloud: elsewhere, `npm run setup:github` fails on this rule.
- `maintenance` covers the maintenance and prerelease branches, as the rulesets below also do, with the rules of `main` apart from the merge queue, which GitHub refuses in a ruleset whose branch names have wildcards: it requires pull requests to be up to date with their branch instead. Since "Publish release" runs no tests, `main` and `maintenance` make sure that each commit was tested as it lands (see [Automatic release](#automatic-release)).
- `reviews` requires a pull request, squash merged once one reviewer approves it and its conversations are resolved. It exempts the `nevoland` GitHub App so that the updates the app merges skip the approval (see [Dependencies](#dependencies)): with an `always` bypass, auto-merge would still wait for the approval, and the checks stay in other rulesets since an exemption covers a whole ruleset.
- `release` requires the "Title and release notes" check.
- `tags` lets only admins and the app create, move or delete `v*` tags, which "Publish release" creates with the app's token (see [Automatic release](#automatic-release)): the app bypasses it with `always` rather than `exempt`, so that each bypass leaves an audit entry.

The required checks come from GitHub Actions only: their `integration_id`, 15368, is the identifier of the GitHub Actions app, so change it if a check moves to another service. Apart from "Lint and unit tests" and "Browser tests", each one has its own ruleset, which goes along with the workflow behind it. Rulesets name the app by its slug (`"actor_slug": "{owner}"`) rather than by its identifier, which differs per owner.

`.github/repository-settings.json` sets squash merges only, merged branches deleted, auto-merge, Dependabot security updates and a read-only default workflow token (declare `permissions:` in new workflows). The `nevoland` GitHub App comes from `setup-github --bots`, run where the bot files of the owner are kept, such as `nevoland/nevoland` (see [Bots](https://github.com/nevoland/setup-github#bots)): until it exists, `npm run setup:github` stops, since rulesets name it.

To enable [releases](#automatic-release), once per repository:

- Check that `.github/repository-settings.json` sets the `PACKAGE_REGISTRY` [repository variable](README.md#repository-variables), then run `npm run setup:github`.
- For npm, either [add this repository's `release-publish.yml` workflow as a trusted publisher](https://docs.npmjs.com/trusted-publishers) of the package, or set the `NPM_TOKEN` repository secret to an npm automation token. Trusted publishing only works once the package exists on npm, so publish the first version with a token.
