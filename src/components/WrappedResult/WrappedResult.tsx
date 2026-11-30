import { memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { DownloadSimple } from '@phosphor-icons/react';
import { WRAPPED_YEAR } from '../../constants/wrapped';
import './WrappedResult.css';

interface WrappedResultProps {
  imageUrl: string;
  username: string;
  onDownload: () => void;
  /** Called with the result container once the image is actually on screen */
  onImageLoad?: (container: HTMLDivElement | null) => void;
}

const WrappedResult = ({ imageUrl, username, onDownload, onImageLoad }: WrappedResultProps) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div className="wrapped-result" ref={containerRef}>
      <figure className="wrapped-figure">
        <img
          src={imageUrl}
          alt={t('wrapped.altText', { year: WRAPPED_YEAR, user: username })}
          onLoad={() => onImageLoad?.(containerRef.current)}
        />
      </figure>
      <button
        type="button"
        className="wrapped-download"
        onClick={onDownload}
        aria-label={t('wrapped.downloadAria')}
      >
        <DownloadSimple size={16} weight="bold" aria-hidden="true" />
        {t('wrapped.download')}
      </button>
    </div>
  );
};

export default memo(WrappedResult);
