/**
 * The few lines that forward a phone to its app store before the website's code has downloaded.
 *
 * `scripts/prerender.js` puts them at the very top of an app's page (/spicecraft, /ryup).
 * Without them a phone downloaded about 440 KB of website code, in six requests, before React
 * started and sent it on; with them it is sent on by the first request. Anything that is not a
 * phone with a store link for this app (a computer, a crawler, an iPhone for an app with no
 * App Store page yet) is left alone and gets the normal page.
 *
 * The rules are the same as src/lib/storeFor.js and the page in
 * public/spicecraft/instagram-post-boost/index.html. e2e/tests/app-link-redirect.spec.js runs
 * all three through the same devices, so they cannot drift apart.
 */

/** `links` is one app's entry in src/data/storeLinks.json: { googlePlay, appStore }. */
function storeRedirectScript(links) {
  return `<script>(function(){var L=${JSON.stringify(links)};var ua=navigator.userAgent||"";var s="none";if(!/bot|crawl|spider|slurp|lighthouse|inspectiontool|mediapartners|googleother/i.test(ua)&&!/Windows Phone/i.test(ua)){if(/iPhone|iPad|iPod/.test(ua))s="appStore";else if(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)s="appStore";else if(/Android/.test(ua))s="googlePlay"}var u=s==="none"?null:L[s];document.documentElement.setAttribute("data-store-redirect",u?s:"none");if(u)window.location.replace(u)})();</script>`;
}

module.exports = { storeRedirectScript };
