import { test as base, expect } from "@playwright/test";

/**
 * Runs against the documentation site that the generator renders for the fixture repository of `createFixtureRepository.ts`, served by `serveFixture.ts` under `/doc/`: `v1` holds `v1.1.0`, `v2` holds `v2.0.0`, and `next` the commit after it.
 */
type Fixtures = {
  /**
   * Errors and warnings that the page logs, which must remain empty.
   */
  messageList: string[];
};

const test = base.extend<Fixtures>({
  messageList: [
    async ({ page }, use) => {
      const messageList: string[] = [];
      page.on("console", (message) => {
        const type = message.type();
        const { url } = message.location();
        // Ignores the icon that browsers request by default, which the pages do not provide
        if (
          (type === "error" || type === "warning") &&
          !url.endsWith("/favicon.ico")
        ) {
          messageList.push(`${type}: ${message.text()} (${url})`);
        }
      });
      page.on("pageerror", (error) => {
        messageList.push(`uncaught: ${error.message}`);
      });
      await use(messageList);
    },
    { auto: true },
  ],
});

test.afterEach(({ messageList }) => {
  expect(messageList).toEqual([]);
});

test("the root of the documentation forwards to the highest major version", async ({
  page,
}) => {
  await page.goto("/doc/");
  await expect(page).toHaveURL("/doc/v2/");
  await expect(page.locator(".tsd-toolbar-contents > .title")).toHaveText(
    "fixture 2.0.0",
  );
});

test("the menu lists the versions, with the version of the page selected", async ({
  page,
}) => {
  await page.goto("/doc/v2/functions/bar.html");
  const menu = page.getByRole("combobox", { name: "Version" });
  await expect(menu.getByRole("option")).toHaveText([
    "next",
    "v2 (2.0.0)",
    "v1 (1.1.0)",
  ]);
  await expect(menu).toHaveValue("v2/");
});

test("choosing a version opens the same page in it", async ({ page }) => {
  await page.goto("/doc/v2/functions/bar.html");
  await page.getByRole("combobox", { name: "Version" }).selectOption("v1/");
  await expect(page).toHaveURL("/doc/v1/functions/bar.html");
  await expect(page.getByRole("combobox", { name: "Version" })).toHaveValue(
    "v1/",
  );
});

test("choosing a version that lacks the page opens its start page", async ({
  messageList,
  page,
}) => {
  await page.goto("/doc/next/functions/baz.html");
  await page.getByRole("combobox", { name: "Version" }).selectOption("v1/");
  await expect(page).toHaveURL("/doc/v1/");
  // The browser reports the page that the menu looked for in v1, which is missing
  expect(messageList).toEqual([
    expect.stringContaining("/doc/v1/functions/baz.html"),
  ]);
  messageList.splice(0);
});

test("a release shows the versions that added and removed a reference", async ({
  page,
}) => {
  await page.goto("/doc/v1/functions/foo.html");
  await expect(page.locator(".tsd-tag-since")).toHaveText("Since 1.0.0", {
    useInnerText: true,
  });
  await expect(page.locator(".tsd-tag-removed")).toHaveText("Removed 2.0.0", {
    useInnerText: true,
  });
});

test("a release shows only the version that added a reference it still has", async ({
  page,
}) => {
  await page.goto("/doc/v2/variables/qux.html");
  await expect(page.locator(".tsd-tag-since")).toHaveText("Since 1.0.0", {
    useInnerText: true,
  });
  await expect(page.locator(".tsd-tag-removed")).toHaveCount(0);
});

test("a release shows next for a reference that only the default branch removed", async ({
  page,
}) => {
  await page.goto("/doc/v2/functions/bar.html");
  await expect(page.locator(".tsd-tag-since")).toHaveText("Since 1.1.0", {
    useInnerText: true,
  });
  await expect(page.locator(".tsd-tag-removed")).toHaveText("Removed next", {
    useInnerText: true,
  });
});

test("next shows next for a reference that no release has", async ({
  page,
}) => {
  await page.goto("/doc/next/functions/baz.html");
  await expect(page.locator(".tsd-toolbar-contents > .title")).toHaveText(
    "fixture next",
  );
  await expect(page.locator(".tsd-tag-since")).toHaveText("Since next", {
    useInnerText: true,
  });
});

test("the sources of a release link to its tag on GitHub", async ({ page }) => {
  await page.goto("/doc/v2/functions/bar.html");
  await expect(
    page.getByRole("link", { name: "lib/main.ts:4" }),
  ).toHaveAttribute(
    "href",
    "https://github.com/example/fixture/blob/v2.0.0/lib/main.ts#L4",
  );
});
