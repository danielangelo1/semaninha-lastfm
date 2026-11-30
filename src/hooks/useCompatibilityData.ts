import { useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { getAvatarUrl, getUserTopArtists } from '../services/LastFMService';
import { COMPATIBILITY_API_CONFIG } from '../constants/compatibility';
import { CompatibilityData, CompatibilityRequest } from '../types/compatibility';
import { computeCompatibility } from '../utils/compatibility';
import { getErrorKey } from '../helpers/errors.helper';
import { withRetry } from '../helpers/retry.helper';

interface UseCompatibilityDataReturn {
  data: CompatibilityData | null;
  loading: boolean;
  fetchCompatibility: (request: CompatibilityRequest) => Promise<void>;
}

const fetchCompatibility = async ({
  userA,
  userB,
  period,
}: CompatibilityRequest): Promise<CompatibilityData> => {
  const { ARTIST_LIMIT } = COMPATIBILITY_API_CONFIG;

  const [artistsA, artistsB, avatarA, avatarB] = await Promise.all([
    withRetry(() => getUserTopArtists(userA, period, ARTIST_LIMIT)),
    withRetry(() => getUserTopArtists(userB, period, ARTIST_LIMIT)),
    getAvatarUrl(userA),
    getAvatarUrl(userB),
  ]);

  return {
    ...computeCompatibility(artistsA.topartists.artist, artistsB.topartists.artist),
    userA: { username: userA, avatarUrl: avatarA },
    userB: { username: userB, avatarUrl: avatarB },
    period,
  };
};

export const useCompatibilityData = (): UseCompatibilityDataReturn => {
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: fetchCompatibility,
    // Success is announced by the page once the image is on screen
    onError: (error) => {
      toast.error(t(`errors.${getErrorKey(error)}`));
      console.error('Compatibility error:', error);
    },
  });

  const fetchCompatibilityCallback = useCallback(
    async ({ userA, userB, period }: CompatibilityRequest): Promise<void> => {
      const a = userA.trim();
      const b = userB.trim();

      if (!a || !b) {
        toast.error(t('compatibility.usernamesRequired'));
        return;
      }
      if (a.toLocaleLowerCase() === b.toLocaleLowerCase()) {
        toast.error(t('compatibility.sameUser'));
        return;
      }

      await mutation.mutateAsync({ userA: a, userB: b, period }).catch(() => {});
    },
    [mutation, t],
  );

  return {
    data: mutation.data ?? null,
    loading: mutation.isPending,
    fetchCompatibility: fetchCompatibilityCallback,
  };
};
