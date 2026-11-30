import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, Flask } from "@phosphor-icons/react";
import { LAB_EXPERIMENTS } from "../../constants/lab";
import "./Lab.css";

const Lab = () => {
  const { t } = useTranslation();

  return (
    <main className="lab">
      <div className="lab-hero">
        <span className="lab-eyebrow">
          <Flask size={14} weight="bold" aria-hidden="true" />
          {t("lab.eyebrow")}
        </span>
        <h1>{t("lab.title")}</h1>
        <p>{t("lab.description")}</p>
      </div>

      <ul className="lab-list">
        {LAB_EXPERIMENTS.map(({ slug, path, isNew }) => (
          <li key={slug}>
            <Link to={path} className="lab-card">
              <span className="lab-card-body">
                <span className="lab-card-title">
                  {t(`lab.experiments.${slug}.title`)}
                  {isNew && <span className="lab-tag">{t("lab.new")}</span>}
                </span>
                <span className="lab-card-text">{t(`lab.experiments.${slug}.description`)}</span>
              </span>
              <ArrowRight className="lab-card-arrow" size={18} weight="bold" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
};

export default Lab;
