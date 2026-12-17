// The devices every store-forwarding page is tried on: /spicecraft and /ryup (their prerendered
// pages and the React pages), and the boosted Instagram post's own page. Real user agents, so
// each case reads as the device it names. `store` is where it must be sent: "appStore",
// "googlePlay", or null for "stays on the page" (a computer, a crawler, a device we cannot tell).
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

const DEVICES = [
  { device: "an iPhone", ua: UA.iPhone, touch: 5, viewport: PHONE, store: "appStore" },
  { device: "an iPhone, inside Instagram's own browser", ua: UA.iPhoneInstagram, touch: 5, viewport: PHONE, store: "appStore" },
  { device: "an iPad that says it is an iPad", ua: UA.iPadOld, touch: 5, viewport: DESKTOP, store: "appStore" },
  { device: "an iPad that says it is a Mac, as every iPad since iPadOS 13 does", ua: UA.macSafari, touch: 5, viewport: DESKTOP, store: "appStore" },
  { device: "an Android phone", ua: UA.androidPhone, touch: 5, viewport: PHONE, store: "googlePlay" },
  { device: "an Android tablet in its mobile mode", ua: UA.androidTablet, touch: 10, viewport: DESKTOP, store: "googlePlay" },
  { device: "an Android tablet asking for desktop sites, which no longer says Android", ua: UA.androidTabletDesktopMode, touch: 10, viewport: DESKTOP, store: null },
  { device: "a Mac", ua: UA.macSafari, touch: 0, viewport: DESKTOP, store: null },
  { device: "a Windows PC", ua: UA.windows, touch: 0, viewport: DESKTOP, store: null },
  { device: "Google's crawler, which reads pages as an Android phone", ua: UA.googlebot, touch: 5, viewport: PHONE, store: null },
  { device: "Apple's crawler, which reads pages as an iPhone", ua: UA.applebot, touch: 5, viewport: PHONE, store: null },
  { device: "Google's other crawler, which has no \"bot\" in its name", ua: UA.googleOther, touch: 5, viewport: PHONE, store: null },
  { device: "an iPhone building an iMessage link preview, which says it is a Mac", ua: UA.iMessagePreview, touch: 5, viewport: PHONE, store: null },
];
module.exports = { UA, PHONE, DESKTOP, DEVICES };
