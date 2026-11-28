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
// Link-preview fetchers (WhatsApp, iMessage, Slack) never run JavaScript, so
// they need no entry here. A real phone whose name happens to contain "bot"
// sees both buttons, which is the safe failure.
const CRAWLER = /bot|crawl|spider|slurp|lighthouse|inspectiontool|mediapartners/i;

export function storeFor(userAgent = "", maxTouchPoints = 0) {
  if (CRAWLER.test(userAgent)) return null;
  // Windows Phone's browser claimed to be both an iPhone and an Android phone.
  if (/Windows Phone/i.test(userAgent)) return null;

  if (/iPhone|iPad|iPod/.test(userAgent)) return "appStore";
  // Since iPadOS 13 an iPad's Safari asks for desktop sites and says it is a
  // Mac. Macs have no touch screen, so more than one touch point is the iPad.
  if (/Macintosh/.test(userAgent) && maxTouchPoints > 1) return "appStore";

  // Phones and tablets alike: Google Play runs on both.
  if (/Android/.test(userAgent)) return "googlePlay";

  return null;
}
