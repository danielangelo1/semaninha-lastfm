import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft } from "@phosphor-icons/react";
import "./LabCrumb.css";

/** Top of every Lab experiment: a way back to /lab and an "Experimental" tag */
const LabCrumb = () => {
  const { t } = useTranslation();

  return (
    <nav className="lab-crumb" aria-label={t("lab.crumbAria")}>
      <Link to="/lab">
        <ArrowLeft size={12} weight="bold" aria-hidden="true" />
        {t("lab.navLink")}
      </Link>
      <span className="lab-crumb-tag">{t("lab.experimental")}</span>
    </nav>
  );
};

export default LabCrumb;
