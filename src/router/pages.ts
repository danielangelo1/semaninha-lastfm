import { ComponentType, createElement, lazy } from "react";

type PageModule = { default: ComponentType };

// A lazy page that can also be loaded ahead of time. Once preloaded it renders
// straight away, so the prerendered HTML isn't swapped for the Suspense fallback.
const lazyPage = (load: () => Promise<PageModule>) => {
  let Loaded: ComponentType | null = null;
  const Lazy = lazy(load);

  const Page = () => createElement(Loaded ?? Lazy);
  const preload = () =>
    load().then((module) => {
      Loaded = module.default;
    });

  return Object.assign(Page, { preload });
};

export const PAGES = {
  "/": lazyPage(() => import("../pages/Home/Home")),
  "/privacy": lazyPage(() => import("../pages/Privacy/Privacy")),
  "/wrapped": lazyPage(() => import("../pages/Wrapped/Wrapped")),
  "/lab": lazyPage(() => import("../pages/Lab/Lab")),
  "/lab/compatibility": lazyPage(() => import("../pages/Lab/Compatibility/Compatibility")),
  "/lab/monthly": lazyPage(() => import("../pages/Lab/Monthly/Monthly")),
  "/lab/forgotten": lazyPage(() => import("../pages/Lab/Forgotten/Forgotten")),
  "/lab/group": lazyPage(() => import("../pages/Lab/Group/Group")),
  "/lab/roast": lazyPage(() => import("../pages/Lab/Roast/Roast")),
  "/lab/rainbow": lazyPage(() => import("../pages/Lab/Rainbow/Rainbow")),
  "/how-to-use": lazyPage(() => import("../pages/HowToUse/HowToUse")),
  "/support": lazyPage(() => import("../pages/Support/Support")),
  "/about": lazyPage(() => import("../pages/Articles/About")),
  "/what-is-a-scrobble": lazyPage(() => import("../pages/Articles/WhatIsAScrobble")),
  "/connect-your-player": lazyPage(() => import("../pages/Articles/ConnectYourPlayer")),
};

/** Loads the page for a path; unknown paths fall back to Home, like the router */
export const preloadPage = (pathname: string): Promise<void> => {
  const page = PAGES[pathname as keyof typeof PAGES] ?? PAGES["/"];
  return page.preload();
};
