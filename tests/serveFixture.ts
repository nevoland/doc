import { execFileSync } from "node:child_process";
import { createReadStream, rmSync } from "node:fs";
import { mkdtemp, realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { createFixtureRepository } from "./createFixtureRepository.ts";

/**
 * Content type of each extension that the site holds.
 */
const CONTENT_TYPE_MAP: Record<string, string> = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
};

/**
 * Creates the fixture repository, renders its documentation site with the generator into `/doc/`, as the demo of a package holds it, and serves it on the port given as first argument. Missing files get a 404, and folders their `index.html`.
 */
const port = Number(process.argv[2]);
const root = await realpath(await mkdtemp(join(tmpdir(), "nevoland-doc-")));
process.on("exit", () => {
  rmSync(root, { force: true, recursive: true });
});
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    process.exit(0);
  });
}
const repository = join(root, "fixture");
const site = join(root, "site");
await createFixtureRepository(repository);
execFileSync(
  process.execPath,
  [
    fileURLToPath(new URL("../lib/cli.ts", import.meta.url)),
    "--versions",
    "--out",
    join(site, "doc"),
  ],
  { cwd: repository, stdio: "inherit" },
);

/**
 * Returns the path of the file to serve for `pathname`, or `undefined` when there is none.
 */
async function servedPath(pathname: string): Promise<string | undefined> {
  const path = join(site, normalize(decodeURIComponent(pathname)));
  if (!path.startsWith(`${site}/`)) {
    return undefined;
  }
  try {
    const stats = await stat(path);
    if (!stats.isDirectory()) {
      return path;
    }
    // A folder is served from its address with a trailing slash only, so that relative links resolve in it
    return pathname.endsWith("/")
      ? servedPath(`${pathname}index.html`)
      : undefined;
  } catch {
    return undefined;
  }
}

createServer((request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");
  void servedPath(pathname).then((path) => {
    if (path === undefined) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "Content-Type":
        CONTENT_TYPE_MAP[extname(path)] ?? "application/octet-stream",
    });
    if (request.method === "HEAD") {
      response.end();
    } else {
      createReadStream(path).pipe(response);
    }
  });
}).listen(port);
