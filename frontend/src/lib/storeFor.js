/**
 * Which app store a visitor's device uses, for /spicecraft (SpiceCraft #465).
 *
 * Returns "appStore", "googlePlay" or null, matching the keys of a product's
 * `stores` entry in data/products.js. null means "show both buttons", and it
 * is the answer whenever there is any doubt: a visitor who sees both buttons
 * can still pick one, but a visitor sent to the wrong store is stuck.
 */

// Crawlers that run JavaScript and dress up as phones. Google reads every page
// as an Android phone and Apple's crawler as an iPhone, so without this a
// crawler would be sent to a store and this page would never be indexed.
// iMessage may build its link preview in a hidden web view that runs the page;
// its user agent says it is a Mac (on an iPhone, with touch points) and carries
// "Facebot Twitterbot", which "bot" catches, so the preview shows this page.
// A real phone whose name happens to contain "bot" (a Cubot, the Botim app)
// sees both buttons, which is the safe failure.
const CRAWLER = /bot|crawl|spider|slurp|lighthouse|inspectiontool|mediapartners|googleother/i;

export function storeFor(userAgent = "", maxTouchPoints = 0) {
  if (CRAWLER.test(userAgent)) return null;
  // Windows Phone's browser claimed to be both an iPhone and an Android phone.
  if (/Windows Phone/i.test(userAgent)) return null;

  if (/iPhone|iPad|iPod/.test(userAgent)) return "appStore";
  // Since iPadOS 13 an iPad's Safari asks for desktop sites and says it is a
  // Mac. Macs have no touch screen, so more than one touch point is the iPad.
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return "appStore";

  // Phones, and tablets in their mobile mode: Google Play runs on both. Chrome
  // on a large Android tablet asks for desktop sites by default and drops
  // "Android" from its user agent, so it sees both buttons.
  if (/Android/.test(userAgent)) return "googlePlay";

  return null;
}
