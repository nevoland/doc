/**
 * Returns the HTML of a page that forwards to `path`, since GitHub Pages cannot redirect.
 */
export function forwardPage(path: string): string {
  return [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '<meta charset="utf-8">',
    `<meta http-equiv="refresh" content="0; url=${path}">`,
    `<link rel="canonical" href="${path}">`,
    "<title>Documentation</title>",
    "</head>",
    "<body>",
    `<p><a href="${path}">Documentation</a></p>`,
    "</body>",
    "</html>",
    "",
  ].join("\n");
}
