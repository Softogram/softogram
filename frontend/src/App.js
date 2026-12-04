/**
 * Softogram SPA router — slimmed for code-splitting (issues #14).
 * Legacy cyan marketing page removed from the bundle.
 */
import React, { Suspense, lazy } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "@/components/redesign/Layout";
import SkipLink from "@/components/SkipLink";
import ConsentBanner from "@/components/ConsentBanner";
import LeadMagnet from "@/components/LeadMagnet";
import ScrollToHash from "@/components/ScrollToHash";

const Home = lazy(() => import("@/pages/Home"));
const Products = lazy(() => import("@/pages/Products"));
const Apps = lazy(() => import("@/pages/Apps"));
const SpiceCraft = lazy(() =>
  import("@/pages/AppPage").then((m) => ({ default: m.SpiceCraft })),
);
const Ryup = lazy(() => import("@/pages/AppPage").then((m) => ({ default: m.Ryup })));
const ClientWork = lazy(() => import("@/pages/ClientWork"));
const Blog = lazy(() => import("@/pages/Blog"));
const BlogPost = lazy(() => import("@/pages/BlogPost"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const PrivacyPolicy = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.PrivacyPolicy })),
);
const TermsAndConditions = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.TermsAndConditions })),
);
const RefundPolicy = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.RefundPolicy })),
);
const CookiePolicy = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.CookiePolicy })),
);
const SpiceCraftPrivacyPolicy = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.SpiceCraftPrivacyPolicy })),
);
const SupportPage = lazy(() =>
  import("@/pages/policies").then((m) => ({ default: m.SupportPage })),
);
const Upsolve = lazy(() => import("@/pages/Upsolve"));
const UpsolveEnrol = lazy(() => import("@/pages/UpsolveEnrol"));
const SpiceCraftInstagramBoost = lazy(() =>
  import("@/pages/AppPage").then((m) => ({ default: m.SpiceCraftInstagramBoost })),
);
const Admin = lazy(() => import("@/pages/Admin"));

function RouteFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ background: "#0d1117", color: "#8b949e", fontFamily: "var(--font-mono)" }}
      data-testid="route-loading"
    >
      loading…
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ScrollToHash />
        {/* First focusable element in the document - must stay above the consent
            banner and lead magnet, both of which render before <Routes>. */}
        <SkipLink />
        <Toaster position="top-center" richColors theme="dark" />
        <ConsentBanner />
        <LeadMagnet />
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/products" element={<Products />} />
              <Route path="/apps" element={<Apps />} />
              <Route path="/client-work" element={<ClientWork />} />
              <Route path="/case-studies" element={<Navigate to="/client-work" replace />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/cookie-policy" element={<CookiePolicy />} />
              {/* Printed on every picture SpiceCraft shares, and in the line sent
                  with it: keep the path. A phone is sent on to its own store. */}
              <Route path="/spicecraft" element={<SpiceCraft />} />
              {/* Ryup's single shareable link, the same idea. */}
              <Route path="/ryup" element={<Ryup />} />
              {/* "Instagram post boost link": the website address on the boosted
                  Instagram post. Same page, tracked store links. */}
              <Route path="/spicecraft/instagram-post-boost" element={<SpiceCraftInstagramBoost />} />
              <Route path="/spicecraft/privacy" element={<SpiceCraftPrivacyPolicy />} />
              {/* SpiceCraft's App Store Support URL. Keep the exact path: changing
                  it means changing the listing on Apple's side. */}
              <Route path="/support" element={<SupportPage />} />
              {/* Printed on the Upsolve by Softogram flyers as a QR code; keep the path. */}
              <Route path="/upsolve" element={<Upsolve />} />
              <Route path="/upsolve/enrol" element={<UpsolveEnrol />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </div>
  );
}

export default App;
