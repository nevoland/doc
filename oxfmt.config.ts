import { defineConfig } from "oxfmt";

export default defineConfig({
  ignorePatterns: [
    ".cache/",
    ".nova/",
    ".vscode/",
    ".zed/",
    "dist/",
    "doc/",
    "node_modules/",
  ],
  printWidth: 80,
  sortImports: {},
  sortPackageJson: false,
});
