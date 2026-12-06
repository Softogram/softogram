// Products catalog (Phase 5) - static seeds; tools open a modal, apps open their own page.
// Real products only (issue #73):
// two open-source tools plus two mobile apps: Ryup live on Android with the
// iPhone version coming, SpiceCraft live on both stores since 2026-11-03.
const { test, expect } = require("@playwright/test");

test.describe("products page", () => {
  test("catalog renders four real product cards", async ({ page }) => {
    await page.goto("/products");
    await expect(page.getByTestId("products-page")).toBeVisible();
    await expect(page.getByTestId("products-hero")).toContainText(
      /build and ship/i,
    );
    await expect(page.getByTestId("product-card")).toHaveCount(4);
    await expect(page.getByTestId("placeholder-page")).toHaveCount(0);
  });

  test("filter chip narrows the grid", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("products-filter-open-source").click();
    await expect(page.getByTestId("product-card")).toHaveCount(2);
    await page.getByTestId("products-filter-mobile-app").click();
    await expect(page.getByTestId("product-card")).toHaveCount(2);
    await page.getByTestId("products-filter-all").click();
    await expect(page.getByTestId("product-card")).toHaveCount(4);
  });

  test("card opens modal with features; close dismisses it", async ({
    page,
  }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").first().click();
    const modal = page.getByTestId("product-modal");
    await expect(modal).toBeVisible();
    await expect(page.getByTestId("product-modal-name")).toBeVisible();
    await expect(page.getByTestId("product-modal-features")).toBeVisible();
    // No fake reviews - reviews block only renders once there are real ones (issue #73).
    await expect(page.getByTestId("product-modal-reviews")).toHaveCount(0);
    await page.getByTestId("product-modal-close").click();
    await expect(modal).toHaveCount(0);
  });

  test("escape and backdrop close the modal", async ({ page }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").nth(1).click();
    await expect(page.getByTestId("product-modal")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("product-modal")).toHaveCount(0);

    await page.getByTestId("product-card").nth(1).click();
    await expect(page.getByTestId("product-modal")).toBeVisible();
    await page
      .getByTestId("product-modal-backdrop")
      .click({ position: { x: 5, y: 5 } });
    await expect(page.getByTestId("product-modal")).toHaveCount(0);
  });

  test("Get started CTA links to home contact, Visit links to the real repo", async ({
    page,
  }) => {
    await page.goto("/products");
    await page.getByTestId("product-card").first().click();
    await expect(page.getByTestId("product-modal-cta")).toHaveAttribute(
      "href",
      "/#contact",
    );
    await expect(page.getByTestId("product-modal-visit")).toHaveAttribute(
      "href",
      /^https:\/\/github\.com\/Softogram\//,
    );
  });

  const APPS = [
    {
      id: "ryup",
      path: "/ryup",
      name: "Ryup",
      play: "https://play.google.com/store/apps/details?id=com.softogram.ryup_app",
      appStore: null,
    },
    {
      id: "spicecraft",
      path: "/spicecraft",
      name: "SpiceCraft",
      play: "https://play.google.com/store/apps/details?id=com.softogram.spicecraft",
      appStore: "https://apps.apple.com/app/spicecraft-sort-puzzle/id6818140363",
    },
  ];

  for (const viewport of [
    { name: "desktop", width: 1280, height: 900 },
    { name: "phone", width: 390, height: 844 },
  ]) {
    for (const app of APPS) {
      test(`${app.name} card opens its own page with the official store badges (${viewport.name})`, async ({ page }) => {
        // A desktop browser's user agent, so the page stays instead of jumping to a store.
        await page.setViewportSize({ width: viewport.width, height: viewport.height });
        await page.goto("/products");
        await page.getByTestId("product-card").filter({ hasText: app.name }).click();
        await expect(page).toHaveURL(new RegExp(`${app.path}$`));
        await expect(page.getByTestId("product-modal")).toHaveCount(0);
        const appPage = page.getByTestId(`${app.id}-page`);
        await expect(appPage).toHaveAttribute("data-store", "none");
        await expect(page.getByTestId(`${app.id}-features`)).toBeVisible();

        const play = page.getByTestId(`${app.id}-google-play`);
        await expect(play).toHaveAttribute("href", app.play);
        await expect(play).toHaveAttribute("target", "_blank");
        await expect(play).toHaveAttribute("rel", "noopener noreferrer");
        const badge = play.getByRole("img", { name: `Get ${app.name} on Google Play` });
        await badge.scrollIntoViewIfNeeded();
        await expect(badge).toBeVisible();
        // The image actually loaded, and is big enough to tap comfortably.
        await expect.poll(() => badge.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
        const box = await badge.boundingBox();
        expect(box.height).toBeGreaterThanOrEqual(48);

        if (app.appStore) {
          // Live on the App Store: a real link, and no "coming soon" note left behind.
          const appStore = page.getByTestId(`${app.id}-app-store`);
          await expect(appStore).toHaveAttribute("href", app.appStore);
          await expect(appStore).toHaveAttribute("target", "_blank");
          await expect(appStore).toHaveAttribute("rel", "noopener noreferrer");
          // Apple's official badge, not a text link, and it loaded.
          const appBadge = appStore.getByRole("img", {
            name: `Download ${app.name} on the App Store`,
          });
          await expect(appBadge).toBeVisible();
          await appBadge.scrollIntoViewIfNeeded();
          await expect.poll(() => appBadge.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
          const appBox = await appBadge.boundingBox();
          // Apple's minimum is 40px, and the two badges should read as one row:
          // the Apple badge is as tall as the Google badge's visible black box
          // (168 of its 250px; the rest of the PNG is transparent margin).
          expect(appBox.height).toBeGreaterThanOrEqual(40);
          expect(Math.abs(appBox.height - (box.height * 168) / 250)).toBeLessThanOrEqual(2);
          await expect(page.getByTestId(`${app.id}-ios-note`)).toHaveCount(0);
          await expect(appPage).not.toContainText("coming soon");
        } else {
          await expect(page.getByTestId(`${app.id}-ios-note`)).toHaveText("iPhone version coming soon");
          await expect(page.getByTestId(`${app.id}-app-store`)).toHaveCount(0);
        }

        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }

  for (const phone of [
    {
      device: "an Android phone",
      ua: "Mozilla/5.0 (Linux; Android 14; SM-A556E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
      goes: APPS[0].play,
    },
    {
      // No iPhone version yet, so there is no store to send them to.
      device: "an iPhone",
      ua: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
      goes: null,
    },
  ]) {
    test.describe(`/ryup on ${phone.device}`, () => {
      test.use({ userAgent: phone.ua, viewport: { width: 390, height: 844 } });

      test(phone.goes ? "goes straight to Google Play" : "stays and says the iPhone version is coming", async ({ page }) => {
        await page.route(/^https:\/\/play\.google\.com\//, (route) =>
          route.fulfill({ status: 200, contentType: "text/html", body: "<title>store stub</title>" })
        );
        await page.goto("/ryup");
        if (phone.goes) {
          await expect(page).toHaveURL(phone.goes);
        } else {
          await expect(page.getByTestId("ryup-page")).toHaveAttribute("data-store", "none");
          await expect(page.getByTestId("ryup-ios-note")).toBeVisible();
          await expect(page.getByTestId("lead-magnet-trigger")).toHaveCount(0);
        }
      });
    });
  }
});
