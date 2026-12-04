/**
 * /spicecraft: the address printed on every picture SpiceCraft shares, and in
 * the line sent with it (SpiceCraft #465). Keep this path.
 *
 * A friend who taps the link on a phone wants the game, not a web page, so an
 * iPhone or iPad goes straight to the App Store and an Android phone to Google
 * Play. Anything else, or a device we cannot tell, sees both buttons.
 * The page still renders on a phone, so if an app's own browser refuses the
 * jump, the right button is there to tap.
 */
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PRODUCTS } from "@/data/products";
import { G, DIM, BORDER } from "@/components/redesign/homePrimitives";
import SeoHead from "@/components/redesign/SeoHead";
import StoreBadges from "@/components/redesign/StoreBadges";
import { metaFor } from "@/lib/routeMeta";
import { storeFor } from "@/lib/storeFor";

const SPICECRAFT = PRODUCTS.find((p) => p.id === "spicecraft");

export default function SpiceCraft() {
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
    setStore(found || "none");
    const url = found && SPICECRAFT.stores[found];
    // replace, not assign: Back from the store must leave this page behind,
    // not land on it and be sent straight back to the store.
    if (url) window.location.replace(url);
  }, []);

  return (
    <>
      <SeoHead {...metaFor("/spicecraft")} />
      <div className="min-h-screen" data-testid="spicecraft-page" data-store={store}>
        <section className="pt-32 pb-28 px-6">
          <div className="max-w-2xl mx-auto text-center">
            {/* The Play Store's feature graphic: the game's own logo and wordmark. */}
            <img
              src="/products/spicecraft-feature.jpg"
              alt="SpiceCraft: sort, pour, solve"
              width={1024}
              height={500}
              className="w-full h-auto rounded-sm mb-10"
              style={{ border: `1px solid ${BORDER}` }}
              data-testid="spicecraft-banner"
            />
            <h1
              className="text-4xl md:text-5xl mb-4"
              style={{ fontFamily: "var(--font-display)", color: "#e2e8f0" }}
            >
              SpiceCraft
            </h1>
            <p className="text-lg mb-8" style={{ color: DIM, fontWeight: 300 }}>
              A sort puzzle set in a spice mill. Free on iPhone and Android.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 mb-10">
              <StoreBadges product={SPICECRAFT} testIdPrefix="spicecraft" />
            </div>
            <p className="text-sm" style={{ color: DIM }}>
              <Link
                to="/spicecraft/privacy"
                className="transition-opacity hover:opacity-80"
                style={{ color: G }}
                data-testid="spicecraft-privacy-link"
              >
                Privacy policy
              </Link>
              <span aria-hidden="true"> · </span>
              <Link
                to="/support"
                className="transition-opacity hover:opacity-80"
                style={{ color: G }}
                data-testid="spicecraft-support-link"
              >
                Support
              </Link>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
