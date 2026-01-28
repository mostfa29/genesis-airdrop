import { useBadgeNFT } from './bridge'; // FIXED: Changed from './badge' to './bridge'
import { Address } from 'wagmi';
import { useMemo } from 'react';

export function useBadgeCount(address?: Address) {
  const { data, isLoading } = useBadgeNFT(address);

  const badgeCount = useMemo(() => {
    // Handle null/undefined data
    if (!data?.user?.galxeBadges) return 0;
    return data.user.galxeBadges.length;
  }, [data]);

  return {
    badgeCount,
    isLoading,
  };
}