import { useCallback, useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { getErrorKey } from '../helpers/errors.helper';
import { scrollToResult } from '../utils/scroll';
import useLocalStorage from './useLocalStorage';

interface UseLabExperimentOptions<TRequest, TData> {
  /** Fetches and computes the experiment's data */
  fetcher: (request: TRequest) => Promise<TData>;
  /** Draws the shareable image. Memoize it on the translation so the image follows the UI language. */
  draw: (data: TData) => Promise<HTMLCanvasElement>;
  successMessage: string;
  /** PNG by default; JPEG suits images made of photos */
  imageType?: 'image/png' | 'image/jpeg';
}

/**
 * The flow every Lab experiment shares: fetch, draw the image, then announce
 * success and scroll to it only once the image is actually on screen.
 */
export const useLabExperiment = <TRequest, TData>({
  fetcher,
  draw,
  successMessage,
  imageType = 'image/png',
}: UseLabExperimentOptions<TRequest, TData>) => {
  const { t } = useTranslation();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  // Set by a new run and consumed by the first image that loads, so redrawing
  // on a language change doesn't toast or scroll again
  const announcePending = useRef(false);

  const mutation = useMutation({
    mutationFn: fetcher,
    onError: (error) => {
      toast.error(t(`errors.${getErrorKey(error)}`));
      console.error('Lab experiment error:', error);
    },
  });
  const data = mutation.data ?? null;

  useEffect(() => {
    if (!data) return;

    // A newer draw (new data or language) wins over one still in flight
    let current = true;
    draw(data)
      .then((canvas) => {
        if (current) setImageUrl(canvas.toDataURL(imageType));
      })
      .catch((error) => {
        console.error('Error drawing the Lab image:', error);
        if (current) toast.error(t(`errors.${getErrorKey(error)}`));
      });
    return () => {
      current = false;
    };
  }, [data, draw, imageType, t]);

  const { mutateAsync } = mutation;
  const run = useCallback(
    async (request: TRequest): Promise<void> => {
      setImageUrl(null);
      announcePending.current = true;
      await mutateAsync(request).catch(() => {});
    },
    [mutateAsync],
  );

  const handleImageLoad = useCallback(
    (container: HTMLElement | null) => {
      if (!announcePending.current) return;
      announcePending.current = false;
      toast.success(successMessage);
      scrollToResult(container);
    },
    [successMessage],
  );

  const loading = mutation.isPending;
  return {
    data,
    imageUrl,
    loading,
    // Covers both the API calls and drawing (artist photos load there)
    preparing: loading || (data !== null && imageUrl === null),
    run,
    handleImageLoad,
  };
};

/** The username saved by the home form, so returning users don't type it again */
export const useSavedUsername = () => {
  const { getLocalStorage } = useLocalStorage();
  return useState(() => getLocalStorage().user ?? '');
};
