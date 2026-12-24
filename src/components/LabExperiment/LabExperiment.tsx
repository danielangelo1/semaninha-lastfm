// Building blocks shared by every Lab experiment page: the hero (with the way
// back to /lab), the generated image with its download button and the loading
// placeholder. Pages bring their own form.
import { ReactNode, useRef } from "react";
import { useTranslation } from "react-i18next";
import { DownloadSimple } from "@phosphor-icons/react";
import LabCrumb from "../LabCrumb/LabCrumb";
import "./LabExperiment.css";

interface LabHeroProps {
  eyebrow: string;
  title: string;
  description: string;
}

export const LabHero = ({ eyebrow, title, description }: LabHeroProps) => (
  <div className="exp-hero">
    <LabCrumb />
    <span className="exp-eyebrow">{eyebrow}</span>
    <h1>{title}</h1>
    <p>{description}</p>
  </div>
);

interface LabResultProps {
  imageUrl: string;
  alt: string;
  fileName: string;
  /** Called with the result container once the image is actually on screen */
  onImageLoad: (container: HTMLDivElement | null) => void;
  /** Fills the column, for images with small details */
  wide?: boolean;
}

export const LabResult = ({ imageUrl, alt, fileName, onImageLoad, wide }: LabResultProps) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  const download = () => {
    const link = document.createElement("a");
    link.download = fileName;
    link.href = imageUrl;
    link.click();
  };

  return (
    <div className="exp-result" ref={containerRef}>
      <figure className={wide ? "exp-figure exp-wide" : "exp-figure"}>
        <img src={imageUrl} alt={alt} onLoad={() => onImageLoad(containerRef.current)} />
      </figure>
      <button type="button" className="exp-download" onClick={download}>
        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
        {t("lab.download")}
      </button>
    </div>
  );
};

/** Same footprint as the 4:5 image (or a square, when wide), so the page doesn't jump when it arrives */
export const LabPlaceholder = ({ children, wide }: { children: ReactNode; wide?: boolean }) => (
  <div className={wide ? "exp-placeholder exp-wide" : "exp-placeholder"} role="status">
    <span>{children}</span>
  </div>
);
