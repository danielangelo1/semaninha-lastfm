import { Outlet } from "react-router";
import { EzoicProvider } from "@ezoic/react-sdk";
import LanguageSuggestion from "../components/LanguageSuggestion/LanguageSuggestion";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { usePageMeta } from "../hooks/usePageMeta";
import { EZOIC_ANALYTICS_URL } from "../constants/ads";

const LayoutDefault = () => {
  usePageMeta();

  return (
    <EzoicProvider analyticsUrl={EZOIC_ANALYTICS_URL}>
      <LanguageSuggestion />
      <Header />
      <Outlet />
      <Footer />
    </EzoicProvider>
  );
};

export default LayoutDefault;
