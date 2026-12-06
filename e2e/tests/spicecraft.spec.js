// softogram.in/spicecraft: the address on every picture a SpiceCraft player
// shares, and in the line sent with it (SpiceCraft #465). A friend who taps it
// on a phone is sent to that phone's store; anything else sees both buttons.
//
// The stores are stubbed: these tests check where the page sends each device,
// not that Apple's and Google's sites are up.
const { test, expect } = require("@playwright/test");
const { urls } = require("../playwright.config");

const APP_STORE = "https://apps.apple.com/app/spicecraft-sort-puzzle/id6818140363";
const GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=com.softogram.spicecraft";

// Real user agents, so each case reads as the device it names.
const UA = {
  iPhone:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  iPhoneInstagram:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22B83 Instagram 356.0.0.31.89 (iPhone15,3; iOS 18_1; en_IN; en; scale=3.00; 1290x2796; 654321)",
  iPadOld:
    "Mozilla/5.0 (iPad; CPU OS 12_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/12.1 Mobile/15E148 Safari/604.1",
  // What an iPad's Safari has sent since iPadOS 13, and what a Mac's Safari sends.
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  androidPhone:
    "Mozilla/5.0 (Linux; Android 14; SM-A556E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  // Chrome on a large Android tablet, which asks for desktop sites by default.
  androidTabletDesktopMode:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  androidTablet:
    "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  windows:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  googlebot:
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  // What iMessage sends when it builds a link preview, from an iPhone or a Mac.
  iMessagePreview:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_1) AppleWebKit/601.2.4 (KHTML, like Gecko) Version/9.0.1 Safari/601.2.4 facebookexternalhit/1.1 Facebot Twitterbot/1.0",
  googleOther:
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; GoogleOther)",
  applebot:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 (Applebot/0.1; +http://www.apple.com/go/applebot)",
};

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 900 };

const CASES = [
  { device: "an iPhone", ua: UA.iPhone, touch: 5, viewport: PHONE, goes: APP_STORE },
  { device: "an iPhone, inside Instagram's own browser", ua: UA.iPhoneInstagram, touch: 5, viewport: PHONE, goes: APP_STORE },
  { device: "an iPad that says it is an iPad", ua: UA.iPadOld, touch: 5, viewport: DESKTOP, goes: APP_STORE },
  { device: "an iPad that says it is a Mac, as every iPad since iPadOS 13 does", ua: UA.macSafari, touch: 5, viewport: DESKTOP, goes: APP_STORE },
  { device: "an Android phone", ua: UA.androidPhone, touch: 5, viewport: PHONE, goes: GOOGLE_PLAY },
  { device: "an Android tablet in its mobile mode", ua: UA.androidTablet, touch: 10, viewport: DESKTOP, goes: GOOGLE_PLAY },
  { device: "an Android tablet asking for desktop sites, which no longer says Android", ua: UA.androidTabletDesktopMode, touch: 10, viewport: DESKTOP, goes: null },
  { device: "a Mac", ua: UA.macSafari, touch: 0, viewport: DESKTOP, goes: null },
  { device: "a Windows PC", ua: UA.windows, touch: 0, viewport: DESKTOP, goes: null },
  { device: "Google's crawler, which reads pages as an Android phone", ua: UA.googlebot, touch: 5, viewport: PHONE, goes: null },
  { device: "Apple's crawler, which reads pages as an iPhone", ua: UA.applebot, touch: 5, viewport: PHONE, goes: null },
  { device: "Google's other crawler, which has no \"bot\" in its name", ua: UA.googleOther, touch: 5, viewport: PHONE, goes: null },
  { device: "an iPhone building an iMessage link preview, which says it is a Mac", ua: UA.iMessagePreview, touch: 5, viewport: PHONE, goes: null },
];

/** Answer every request to either store with a stub page, and record it. */
async function stubStores(page) {
  const visits = [];
  await page.route(/^https:\/\/(apps\.apple\.com|play\.google\.com)\//, (route) => {
    visits.push(route.request().url());
    return route.fulfill({ status: 200, contentType: "text/html", body: "<title>store stub</title>" });
  });
  return visits;
}

/** Report this many touch points, as the device's own browser would. */
async function touchPoints(page, n) {
  await page.addInitScript((points) => {
    Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => points, configurable: true });
  }, n);
}

for (const c of CASES) {
  test.describe(`/spicecraft on ${c.device}`, () => {
    test.use({ userAgent: c.ua, viewport: c.viewport });

    if (c.goes) {
      test(`goes straight to ${c.goes === APP_STORE ? "the App Store" : "Google Play"}`, async ({ page }) => {
        await touchPoints(page, c.touch);
        const visits = await stubStores(page);
        await page.goto("/spicecraft");
        await expect(page).toHaveURL(c.goes);
        // Once: a second jump would cancel the first one mid-flight.
        expect(visits).toEqual([c.goes]);
      });
    } else {
      test("stays, and shows both store buttons", async ({ page }) => {
        await touchPoints(page, c.touch);
        const visits = await stubStores(page);
        await page.goto("/spicecraft");
        // data-store is set once the page has looked at the device, so this waits
        // for the decision itself rather than for an arbitrary length of time.
        await expect(page.getByTestId("spicecraft-page")).toHaveAttribute("data-store", "none");
        await expect(page.getByTestId("spicecraft-app-store")).toHaveAttribute("href", APP_STORE);
        await expect(page.getByTestId("spicecraft-google-play")).toHaveAttribute("href", GOOGLE_PLAY);
        // With or without the slash: the live site adds it, and so does the test server now that
        // /spicecraft/ is also a folder (the boost page lives in it).
        expect(new URL(page.url()).pathname).toMatch(/^\/spicecraft\/?$/);
        expect(visits).toEqual([]);
      });
    }
  });
}

// The live site answers /spicecraft with a 302 to /spicecraft/ (S3 serves a
// folder's index.html that way), so the address a visitor's browser ends up
// on has the slash.
test.describe("/spicecraft/ with the slash, as the live site redirects to", () => {
  test("still sends an iPhone to the App Store", async ({ browser }) => {
    const context = await browser.newContext({ userAgent: UA.iPhone, viewport: PHONE });
    const page = await context.newPage();
    await touchPoints(page, 5);
    const visits = await stubStores(page);
    await page.goto("/spicecraft/");
    await expect(page).toHaveURL(APP_STORE);
    expect(visits).toEqual([APP_STORE]);
    await context.close();
  });

  test("still shows a PC the page, with no launch-checklist popup", async ({ browser }) => {
    const context = await browser.newContext({ userAgent: UA.windows, viewport: DESKTOP });
    const page = await context.newPage();
    await stubStores(page);
    await page.goto("/spicecraft/");
    await expect(page.getByTestId("spicecraft-page")).toHaveAttribute("data-store", "none");
    await expect(page.getByRole("heading", { level: 1, name: "SpiceCraft" })).toBeVisible();
    await expect(page.getByTestId("lead-magnet-trigger")).toHaveCount(0);
    await context.close();
  });
});

test.describe("/spicecraft on a phone, then Back", () => {
  test.use({ userAgent: UA.iPhone, viewport: PHONE });

  test("Back from the store leaves the page behind instead of bouncing to the store again", async ({ page }) => {
    await touchPoints(page, 5);
    await stubStores(page);
    await page.goto("/");
    await page.goto("/spicecraft");
    await expect(page).toHaveURL(APP_STORE);
    await page.goBack();
    // With location.assign the page would still be in the history, and Back
    // would land on it and be sent straight back to the store.
    await expect(page).toHaveURL(`${urls.FRONTEND_URL}/`);
  });
});

for (const viewport of [
  { name: "desktop", ...DESKTOP },
  { name: "narrow window", ...PHONE },
]) {
  test.describe(`/spicecraft (${viewport.name})`, () => {
    test.use({ userAgent: UA.windows, viewport: { width: viewport.width, height: viewport.height } });

    test.beforeEach(async ({ page }) => {
      await stubStores(page);
      await page.goto("/spicecraft");
      await expect(page.getByTestId("spicecraft-page")).toHaveAttribute("data-store", "none");
    });

    test("renders the game's page, not the 404", async ({ page }) => {
      await expect(page).toHaveTitle("SpiceCraft by Softogram | Free sort puzzle for iPhone and Android");
      await expect(page.getByTestId("not-found-page")).toHaveCount(0);
      await expect(page.getByRole("heading", { level: 1, name: "SpiceCraft" })).toBeVisible();
      await expect(page.getByText("A sort puzzle set in a spice mill. Free on iPhone and Android.")).toBeVisible();
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://softogram.in/spicecraft");
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        "content",
        "https://softogram.in/products/spicecraft-feature.jpg"
      );
    });

    test("shows the game's logo and both store buttons, every picture loaded", async ({ page }) => {
      for (const [testId, alt] of [
        ["spicecraft-banner", "SpiceCraft: sort, pour, solve"],
        ["spicecraft-app-store", "Download SpiceCraft on the App Store"],
        ["spicecraft-google-play", "Get SpiceCraft on Google Play"],
      ]) {
        const target = page.getByTestId(testId);
        const img = (await target.evaluate((el) => el.tagName)) === "IMG" ? target : target.getByRole("img", { name: alt });
        await expect(img).toHaveAttribute("alt", alt);
        await img.scrollIntoViewIfNeeded();
        await expect(img).toBeVisible();
        // Loaded, rather than a broken-image box.
        expect(await img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
      }
      for (const testId of ["spicecraft-app-store", "spicecraft-google-play"]) {
        await expect(page.getByTestId(testId)).toHaveAttribute("target", "_blank");
        await expect(page.getByTestId(testId)).toHaveAttribute("rel", "noopener noreferrer");
      }
    });

    test("links to the game's privacy policy and support page", async ({ page }) => {
      await page.getByTestId("spicecraft-privacy-link").click();
      await expect(page).toHaveURL(/\/spicecraft\/privacy$/);
      await expect(page.getByRole("heading", { name: /spicecraft privacy policy/i })).toBeVisible();
      await page.goBack();
      await page.getByTestId("spicecraft-support-link").click();
      await expect(page).toHaveURL(/\/support$/);
    });

    test("never scrolls sideways", async ({ page }) => {
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  });
}

// The boosted Instagram post's address is one small static file, not part of the React app, so
// a phone is sent on without first downloading the website's code. Its rules are written out
// again inside that file, so every device above is run through it too: if the two ever
// disagree, one of these fails.
const BOOST_PATH = "/spicecraft/instagram-post-boost/";
const BOOST_APP_STORE =
  "https://apps.apple.com/app/apple-store/id6818140363?pt=129533520&ct=instagram%20post%20boost&mt=8";
const BOOST_GOOGLE_PLAY =
  "https://play.google.com/store/apps/details?id=com.softogram.spicecraft&referrer=utm_source%3Dinstagram%26utm_medium%3Dpaid_social%26utm_campaign%3Dinstagram_post_boost";
const BOOST_OF = { [APP_STORE]: BOOST_APP_STORE, [GOOGLE_PLAY]: BOOST_GOOGLE_PLAY };

for (const c of CASES) {
  test.describe(`the Instagram post boost link on ${c.device}`, () => {
    test.use({ userAgent: c.ua, viewport: c.viewport });

    if (c.goes) {
      test(`goes straight to the tracked link for ${c.goes === APP_STORE ? "the App Store" : "Google Play"}`, async ({ page }) => {
        await touchPoints(page, c.touch);
        const visits = await stubStores(page);
        await page.goto(BOOST_PATH);
        await expect(page).toHaveURL(BOOST_OF[c.goes]);
        expect(visits).toEqual([BOOST_OF[c.goes]]);
      });
    } else {
      test("stays, and shows both buttons with the tracked links", async ({ page }) => {
        await touchPoints(page, c.touch);
        const visits = await stubStores(page);
        await page.goto(BOOST_PATH);
        await expect(page.getByTestId("spicecraft-page")).toHaveAttribute("data-store", "none");
        await expect(page.getByTestId("spicecraft-app-store")).toHaveAttribute("href", BOOST_APP_STORE);
        await expect(page.getByTestId("spicecraft-google-play")).toHaveAttribute("href", BOOST_GOOGLE_PLAY);
        expect(visits).toEqual([]);
      });
    }
  });
}

test.describe("the Instagram post boost link is fast", () => {
  test.use({ userAgent: UA.androidPhone, viewport: PHONE });

  test("downloads no website code before sending a phone on", async ({ page }) => {
    await touchPoints(page, 5);
    await stubStores(page);
    const requested = [];
    page.on("request", (r) => requested.push(new URL(r.url()).pathname));
    await page.goto(BOOST_PATH);
    await expect(page).toHaveURL(BOOST_GOOGLE_PLAY);
    expect(requested.filter((p) => p.startsWith("/static/"))).toEqual([]);
  });

  test("Back from the store does not bounce to the store again", async ({ page }) => {
    await touchPoints(page, 5);
    await stubStores(page);
    await page.goto("/");
    await page.goto(BOOST_PATH);
    await expect(page).toHaveURL(BOOST_GOOGLE_PLAY);
    await page.goBack();
    await expect(page).toHaveURL(`${urls.FRONTEND_URL}/`);
  });
});

test.describe("the Instagram post boost link on a PC", () => {
  test.use({ userAgent: UA.windows, viewport: DESKTOP });

  test("has the game's name and a title, and never scrolls sideways", async ({ page }) => {
    await stubStores(page);
    await page.goto(BOOST_PATH);
    await expect(page).toHaveTitle("Get SpiceCraft | Free sort puzzle by Softogram");
    await expect(page.getByRole("heading", { level: 1, name: "SpiceCraft" })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("the launch-checklist popup", () => {
  test.use({ userAgent: UA.windows, viewport: DESKTOP });

  test("is shown on /apps, so its absence below means something", async ({ page }) => {
    await page.goto("/apps");
    await expect(page.getByTestId("lead-magnet-trigger")).toBeVisible();
  });

  test("is not offered to a friend who came for the game", async ({ page }) => {
    await stubStores(page);
    await page.goto("/spicecraft");
    await expect(page.getByTestId("spicecraft-page")).toHaveAttribute("data-store", "none");
    await expect(page.getByTestId("lead-magnet-trigger")).toHaveCount(0);
  });
});
