// An app's address (/spicecraft, /ryup) forwards a phone to its store before any of the website's
// code downloads: the build puts a few lines first in the page's <head> (frontend/scripts/
// storeRedirect.js). This serves exactly those lines, as the build writes them, to every device
// in fixtures/devices.js, so the rules cannot drift from src/lib/storeFor.js or from the boosted
// post's own page (tested in spicecraft.spec.js).
const { test, expect } = require("@playwright/test");
const path = require("path");
const { DEVICES } = require("../fixtures/devices");

const frontend = path.join(__dirname, "..", "..", "frontend");
const { storeRedirectScript } = require(path.join(frontend, "scripts", "storeRedirect.js"));
const storeLinks = require(path.join(frontend, "src", "data", "storeLinks.json"));
const routeMeta = require(path.join(frontend, "src", "data", "routeMeta.json"));

const STORE_HOSTS = /^https:\/\/(apps\.apple\.com|play\.google\.com)\//;

/** Where a device must be sent for an app, or null: an app with no App Store page keeps iPhones. */
function expected(app, store) {
  return store ? storeLinks[app][store] || null : null;
}

for (const [app, route] of [
  ["spicecraft", "/spicecraft/"],
  ["ryup", "/ryup/"],
]) {
  test.describe(`${route} before the website's code downloads`, () => {
    test("is listed in routeMeta.json, so the build writes the lines", () => {
      expect(routeMeta.routes[route.replace(/\/$/, "")].storeLinks).toBe(app);
    });

    for (const d of DEVICES) {
      test.describe(d.device, () => {
        test.use({ userAgent: d.ua, viewport: d.viewport });

        test(expected(app, d.store) ? "is sent straight to its store" : "stays on the page", async ({ page }) => {
          await page.addInitScript((n) => {
            Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => n, configurable: true });
          }, d.touch);
          const asked = [];
          const to = expected(app, d.store);
          await page.route(STORE_HOSTS, (r) => {
            asked.push(r.request().url());
            return r.fulfill({ status: 200, contentType: "text/html", body: "<title>store stub</title>" });
          });
          // The page exactly as the build writes it, with the website's own files unavailable:
          // a forward that needed them would never happen.
          const requested = [];
          page.on("request", (r) => requested.push(new URL(r.url()).pathname));
          await page.route("https://softogram.test/**", (r) =>
            new URL(r.request().url()).pathname === route
              ? r.fulfill({
                  status: 200,
                  contentType: "text/html",
                  body: `<!doctype html><html><head>${storeRedirectScript(storeLinks[app])}<title>page</title></head><body></body></html>`,
                })
              : r.fulfill({ status: 404, body: "" })
          );
          await page.goto(`https://softogram.test${route}`);
          if (to) {
            await expect(page).toHaveURL(to);
            expect(asked).toEqual([to]);
          } else {
            await expect(page.locator("html")).toHaveAttribute("data-store-redirect", "none");
            expect(asked).toEqual([]);
          }
          expect(requested.filter((p) => p.startsWith("/static/"))).toEqual([]);
        });
      });
    }
  });
}

test("the React pages and the early lines use the same store links", async ({ page }) => {
  // /apps lists every store link from data/products.js, which reads storeLinks.json.
  await page.goto("/apps");
  for (const [app, store, testId] of [
    ["spicecraft", "googlePlay", "apps-spicecraft-google-play"],
    ["spicecraft", "appStore", "apps-spicecraft-app-store"],
    ["ryup", "googlePlay", "apps-ryup-google-play"],
  ]) {
    await expect(page.getByTestId(testId)).toHaveAttribute("href", storeLinks[app][store]);
  }
});
