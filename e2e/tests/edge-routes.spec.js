// The Lambda@Edge function must serve the prerendered page of every route in
// routeMeta.json (issue #80). Its list is kept by hand beside that file, and
// had drifted: /spicecraft/privacy and /support were prerendered but missing
// from it. This runs the real handler on a fake CloudFront event, no browser.
const { test, expect } = require("@playwright/test");
const path = require("path");

const { handler } = require(path.join(__dirname, "..", "..", "workers", "blog-og", "index.js"));
const { routes } = require(path.join(__dirname, "..", "..", "frontend", "src", "data", "routeMeta.json"));

function viewerRequest(uri, userAgent = "Mozilla/5.0") {
  return {
    Records: [{ cf: { request: { uri, headers: { "user-agent": [{ key: "User-Agent", value: userAgent }] } } } }],
  };
}

// "/" is served from the bucket root, which the prerender step overwrites in place.
for (const route of Object.keys(routes).filter((r) => r !== "/")) {
  test(`the edge function serves ${route}'s prerendered page`, async () => {
    const result = await handler(viewerRequest(route));
    expect(result.uri).toBe(`${route}/index.html`);
  });
}

test("the edge function leaves an unknown route to the app's own 404", async () => {
  const result = await handler(viewerRequest("/definitely-not-a-page"));
  expect(result.uri).toBe("/definitely-not-a-page");
});
