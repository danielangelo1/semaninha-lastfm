import { Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import LayoutDefault from "../layouts/LayoutDefault";
import LoadingSpinner from "../components/LoadingSpinner/LoadingSpinner";
import { getBasename, getLanguageFromPath } from "../i18n/languages";
import { PAGES } from "./pages";

const Home = PAGES["/"];
const Privacy = PAGES["/privacy"];
const Wrapped = PAGES["/wrapped"];
const Lab = PAGES["/lab"];
const Compatibility = PAGES["/lab/compatibility"];
const Monthly = PAGES["/lab/monthly"];
const Forgotten = PAGES["/lab/forgotten"];
const Group = PAGES["/lab/group"];
const Roast = PAGES["/lab/roast"];
const Rainbow = PAGES["/lab/rainbow"];
const HowToUse = PAGES["/how-to-use"];
const Support = PAGES["/support"];
const About = PAGES["/about"];
const WhatIsAScrobble = PAGES["/what-is-a-scrobble"];
const ConnectYourPlayer = PAGES["/connect-your-player"];

// Shared by the browser router and the build-time prerender
export const AppRoutes = () => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route element={<LayoutDefault />}>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/wrapped" element={<Wrapped />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/lab/compatibility" element={<Compatibility />} />
          <Route path="/lab/monthly" element={<Monthly />} />
          <Route path="/lab/forgotten" element={<Forgotten />} />
          <Route path="/lab/group" element={<Group />} />
          <Route path="/lab/roast" element={<Roast />} />
          <Route path="/lab/rainbow" element={<Rainbow />} />
          <Route path="/how-to-use" element={<HowToUse />} />
          <Route path="/support" element={<Support />} />
          <Route path="/about" element={<About />} />
          <Route path="/what-is-a-scrobble" element={<WhatIsAScrobble />} />
          <Route path="/connect-your-player" element={<ConnectYourPlayer />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

const Router = () => {
  return (
    <BrowserRouter basename={getBasename(getLanguageFromPath(window.location.pathname))}>
      <AppRoutes />
    </BrowserRouter>
  );
};

export default Router;
