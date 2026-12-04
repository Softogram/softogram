/**
 * One page per mobile app: a single link that works for both stores.
 *
 * /spicecraft is printed on every picture SpiceCraft shares, and in the line
 * sent with it (SpiceCraft #465). Keep that path, and /ryup.
 *
 * Someone who taps the link on a phone wants the app, not a web page, so an
 * iPhone or iPad goes straight to the App Store and an Android phone to Google
 * Play. Anything else, a device we cannot tell, or a phone whose store does not
 * have the app yet, sees the page. The page still renders on a phone, so if an
 * app's own browser refuses the jump, the right button is there to tap.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PRODUCTS } from "@/data/products";
import { G, DIM, BORDER } from "@/components/redesign/homePrimitives";
import SeoHead from "@/components/redesign/SeoHead";
import StoreBadges from "@/components/redesign/StoreBadges";
import { metaFor } from "@/lib/routeMeta";
import { storeFor } from "@/lib/storeFor";

const byId = (id) => PRODUCTS.find((p) => p.id === id);
const SPICECRAFT = byId("spicecraft");
const RYUP = byId("ryup");

/** `stores` and `route` let a tracked advert link reuse an app's page. */
function AppPage({ app, stores = app.stores, route = app.page.path }) {
  // Which store this device was sent to, or "none". Shown as data-store so a
  // test can tell "decided to stay" apart from "has not decided yet".
  const [store, setStore] = useState();
  // React's StrictMode runs this effect twice in development, where a second
  // location.replace cancels the first mid-flight. Production runs it once;
  // this keeps development the same, so a test that waits on the navigation
  // itself does not see it aborted.
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const found = storeFor(navigator.userAgent, navigator.maxTouchPoints);
    const url = found && stores[found];
    setStore(url ? found : "none");
    // replace, not assign: Back from the store must leave this page behind,
    // not land on it and be sent straight back to the store.
    if (url) window.location.replace(url);
  }, [stores]);

  const { banner, icon, tagline, privacyPath } = app.page;

  return (
    <>
      <SeoHead {...metaFor(route)} />
      <div className="min-h-screen" data-testid={`${app.id}-page`} data-store={store}>
        <section className="pt-32 pb-28 px-6">
          <div className="max-w-2xl mx-auto text-center">
            {banner ? (
              <img
                {...banner}
                className="w-full h-auto rounded-sm mb-10"
                style={{ border: `1px solid ${BORDER}` }}
                data-testid={`${app.id}-banner`}
              />
            ) : (
              <img
                src={icon || app.img}
                alt={`${app.name} app icon`}
                width={128}
                height={128}
                className="mx-auto w-32 h-32 object-contain mb-8"
                data-testid={`${app.id}-banner`}
              />
            )}
            <h1
              className="text-4xl md:text-5xl mb-4"
              style={{ fontFamily: "var(--font-display)", color: "#e2e8f0" }}
            >
              {app.name}
            </h1>
            <p className="text-lg mb-8" style={{ color: DIM, fontWeight: 300 }}>
              {tagline}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-10">
              <StoreBadges product={{ ...app, stores }} testIdPrefix={app.id} />
            </div>
            <p className="text-sm leading-relaxed text-left mb-6" style={{ color: DIM }}>
              {app.longDesc}
            </p>
            <ul className="text-left space-y-2 mb-10" data-testid={`${app.id}-features`}>
              {app.features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm" style={{ color: "#cbd5e1" }}>
                  <span style={{ color: G }} aria-hidden="true">✓</span> {f}
                </li>
              ))}
            </ul>
            <p className="text-sm" style={{ color: DIM }}>
              {privacyPath && (
                <>
                  <Link
                    to={privacyPath}
                    className="transition-opacity hover:opacity-80"
                    style={{ color: G }}
                    data-testid={`${app.id}-privacy-link`}
                  >
                    Privacy policy
                  </Link>
                  <span aria-hidden="true"> · </span>
                  <Link
                    to="/support"
                    className="transition-opacity hover:opacity-80"
                    style={{ color: G }}
                    data-testid={`${app.id}-support-link`}
                  >
                    Support
                  </Link>
                  <span aria-hidden="true"> · </span>
                </>
              )}
              <Link
                to="/products"
                className="transition-opacity hover:opacity-80"
                style={{ color: G }}
                data-testid={`${app.id}-products-link`}
              >
                All products
              </Link>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

export function SpiceCraft() {
  return <AppPage app={SPICECRAFT} />;
}

export function Ryup() {
  return <AppPage app={RYUP} />;
}

export function SpiceCraftInstagramBoost() {
  return (
    <AppPage
      app={SPICECRAFT}
      stores={SPICECRAFT.instagramPostBoostStores}
      route="/spicecraft/instagram-post-boost"
    />
  );
}
