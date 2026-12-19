import { Outlet } from "react-router-dom";
import LanguageSuggestion from "../components/LanguageSuggestion/LanguageSuggestion";
import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";
import { usePageMeta } from "../hooks/usePageMeta";

const LayoutDefault = () => {
  usePageMeta();

  return (
    <>
      <LanguageSuggestion />
      <Header />
      <Outlet />
      <Footer />
    </>
  );
};

export default LayoutDefault;
