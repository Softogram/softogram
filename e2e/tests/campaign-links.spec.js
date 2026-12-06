// The anonymous count of visits to a campaign link (the address on the boosted Instagram post).
// The small static page sends one beacon to the backend just before it forwards a phone to its
// store, and the admin analytics tab shows the count. Nothing that identifies a visitor is kept.
const { test, expect } = require("@playwright/test");
const { BACKEND_URL } = require("../fixtures/helpers");

const ANDROID =
  "Mozilla/5.0 (Linux; Android 14; SM-A556E) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const WINDOWS =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const GOOGLEBOT =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.6778.69 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const CAMPAIGN = "e2e_campaign_" + Date.now();

async function adminToken(request) {
  const res = await request.post(`${BACKEND_URL}/api/admin/login`, {
    data: { email: "admin@example.com", password: "e2e-admin-password" },
  });
  return (await res.json()).token;
}

/** The visits of one campaign (by default this test file's own), by store and device. */
async function mine(request, campaign = CAMPAIGN) {
  const token = await adminToken(request);
  const res = await request.get(`${BACKEND_URL}/api/admin/analytics`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(res.status()).toBe(200);
  const rows = (await res.json()).campaignLinks.byStoreAndDevice.filter((r) => r.campaign === campaign);
  const count = (store, device) =>
    rows.filter((r) => r.store === store && r.device === device).reduce((n, r) => n + r.count, 0);
  return { rows, count, total: rows.reduce((n, r) => n + r.count, 0) };
}

function hit(request, query, userAgent = ANDROID, headers = {}) {
  return request.post(`${BACKEND_URL}/api/campaign-hit?${query}`, {
    headers: { "User-Agent": userAgent, ...headers },
  });
}

test.describe("campaign link counter (API)", () => {
  test("counts a visit by store and device, and keeps nothing that identifies a visitor", async ({ request }) => {
    await hit(request, `c=${CAMPAIGN}&s=googlePlay`, ANDROID, { "X-E2E-Client-Id": "campaign-a" });
    await hit(request, `c=${CAMPAIGN}&s=appStore`, IPHONE, { "X-E2E-Client-Id": "campaign-b" });
    const res = await hit(request, `c=${CAMPAIGN}&s=none`, WINDOWS, { "X-E2E-Client-Id": "campaign-c" });
    expect(res.status()).toBe(204);

    const seen = await mine(request);
    expect(seen.total).toBe(3);
    expect(seen.count("googlePlay", "android")).toBe(1);
    expect(seen.count("appStore", "ios")).toBe(1);
    expect(seen.count("none", "other")).toBe(1);
    // A row holds only the campaign, the store and a coarse device kind.
    for (const row of seen.rows) {
      expect(Object.keys(row).sort()).toEqual(["campaign", "count", "device", "store"]);
    }
  });

  test("ignores crawlers", async ({ request }) => {
    const before = (await mine(request)).total;
    const res = await hit(request, `c=${CAMPAIGN}&s=googlePlay`, GOOGLEBOT, { "X-E2E-Client-Id": "campaign-bot" });
    expect(res.status()).toBe(204);
    expect((await mine(request)).total).toBe(before);
  });

  test("refuses an unknown store and a badly named campaign", async ({ request }) => {
    expect((await hit(request, `c=${CAMPAIGN}&s=elsewhere`)).status()).toBe(422);
    expect((await hit(request, "c=Bad Name!&s=none")).status()).toBe(422);
    expect((await hit(request, `s=none`)).status()).toBe(422);
  });

  test("a flood from one client is limited", async ({ request }) => {
    const headers = { "X-E2E-Client-Id": "campaign-flood", "X-E2E-Strict-Limit": "1" };
    const statuses = [];
    for (let i = 0; i < 4; i++) {
      statuses.push((await hit(request, `c=${CAMPAIGN}&s=none`, WINDOWS, headers)).status());
    }
    expect(statuses).toEqual([204, 204, 429, 429]);
  });

  test("the admin analytics need the admin's login", async ({ request }) => {
    const res = await request.get(`${BACKEND_URL}/api/admin/analytics`);
    expect(res.status()).toBe(401);
  });
});

test.describe("the boost page counts its own visit", () => {
  test.use({ userAgent: ANDROID, viewport: { width: 390, height: 844 } });

  test("an Android phone is counted as sent to Google Play, then forwarded", async ({ page, request }) => {
    const real = (await mine(request, "instagram_post_boost")).count("googlePlay", "android");
    await page.route(/^https:\/\/(apps\.apple|play\.google)\.com\//, (r) =>
      r.fulfill({ status: 200, contentType: "text/html", body: "stub" })
    );
    const sent = page.waitForRequest((r) => r.url().includes("/api/campaign-hit"));
    await page.goto("/spicecraft/instagram-post-boost/");
    const url = new URL((await sent).url());
    expect(url.searchParams.get("c")).toBe("instagram_post_boost");
    expect(url.searchParams.get("s")).toBe("googlePlay");
    await expect(page).toHaveURL(/play\.google\.com/);
    // The beacon outlives the page that sent it: the backend has counted the visit.
    await expect
      .poll(async () => (await mine(request, "instagram_post_boost")).count("googlePlay", "android"))
      .toBe(real + 1);
  });
});

test.describe("admin dashboard card", () => {
  test("shows the visits on the analytics tab", async ({ page, request }) => {
    await hit(request, `c=instagram_post_boost&s=appStore`, IPHONE, { "X-E2E-Client-Id": "campaign-card" });
    await page.goto("/admin");
    await page.getByTestId("admin-email").fill("admin@example.com");
    await page.getByTestId("admin-password").fill("e2e-admin-password");
    await page.getByTestId("admin-login-button").click();
    await expect(page.getByTestId("admin-page")).toBeVisible({ timeout: 10000 });
    await page.getByTestId("admin-tab-analytics").click();
    await expect(page.getByTestId("admin-campaign-links")).toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId("admin-campaign-links-total")).toBeVisible();
    await expect(page.getByTestId("admin-campaign-links")).toContainText("instagram_post_boost");
  });
});
