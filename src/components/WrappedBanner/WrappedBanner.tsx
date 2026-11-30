import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight } from "@phosphor-icons/react";
import { WRAPPED_YEAR } from "../../constants/wrapped";
import "./WrappedBanner.css";

// Seasonal call to the Wrapped on the home page. When the Wrapped is turned
// off for the year, comment out its use in Home instead of deleting it.
const WrappedBanner = () => {
  const { t } = useTranslation();

  return (
    <Link to="/wrapped" className="wrapped-banner">
      <span className="wrapped-banner-glow" aria-hidden="true" />
      <span className="wrapped-banner-year" aria-hidden="true">
        {WRAPPED_YEAR}
      </span>
      <span className="wrapped-banner-body">
        <span className="wrapped-banner-eyebrow">
          {t("wrapped.banner.eyebrow", { year: WRAPPED_YEAR })}
        </span>
        <span className="wrapped-banner-title">{t("wrapped.banner.title")}</span>
        <span className="wrapped-banner-text">{t("wrapped.banner.text")}</span>
      </span>
      <span className="wrapped-banner-cta">
        {t("wrapped.banner.cta")}
        <ArrowRight size={14} weight="bold" aria-hidden="true" />
      </span>
    </Link>
  );
};

export default WrappedBanner;
