import React, { useMemo } from 'react';
import classNames from 'classnames';
import { useAccount, useNetwork } from 'wagmi';
import { useNativeBalance } from '@/hooks/useNativeBalance';
import { useBadgeCount } from '@/hooks/useBadgeCount';
import { formatCompactNumber, formatUSD } from '@/utils/format';

interface WalletBalanceWidgetProps {
  className?: string;
  showBadgeCount?: boolean;
  showUSD?: boolean;
  compact?: boolean;
}

export default function WalletBalanceWidget({
  className,
  showBadgeCount = true,
  showUSD = true,
  compact = false,
}: WalletBalanceWidgetProps) {
  const { address } = useAccount();
  const { chain } = useNetwork();
  const { balance, symbol, usdValue, isLoading, isRefreshing, canRefresh, refresh } = useNativeBalance(address);
  const { badgeCount, isLoading: isBadgeLoading } = useBadgeCount(address);

  // Get chain-specific icon
  const chainIcon = useMemo(() => {
    const icons: Record<number, string> = {
      1: '/img/chains/ethereum.svg',
      56: '/img/chains/bnb.svg',
      137: '/img/chains/polygon.svg',
      59144: '/img/chains/linea.svg',
    };
    return icons[chain?.id || 1] || icons[1];
  }, [chain?.id]);

  const displayBalance = useMemo(() => {
    const numBalance = parseFloat(balance);
    return compact ? formatCompactNumber(numBalance, 2) : balance;
  }, [balance, compact]);

  if (!address) return null;

  return (
    <div
      className={classNames(
        'backdrop-box flex items-center gap-3 rounded-lg p-3',
        className
      )}
    >
      {/* Native Token Balance */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <img src={chainIcon} alt={symbol} className="h-5 w-5 rounded-full" />
          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              {isLoading ? (
                <div className="h-4 w-20 animate-pulse rounded bg-white/10" />
              ) : (
                <>
                  <span className="text-sm font-semibold">
                    {displayBalance}
                  </span>
                  <span className="text-xs opacity-60">{symbol}</span>
                </>
              )}
            </div>
            {showUSD && !isLoading && (
              <span className="text-xs opacity-50">
                {formatUSD(usdValue)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Divider */}
      {showBadgeCount && (
        <div className="h-8 w-px bg-white/10" />
      )}

      {/* Badge Count */}
      {showBadgeCount && (
        <div className="flex items-center gap-2">
          <img src="/img/badge_icon.png" alt="Badges" className="h-5 w-5" />
          <div className="flex flex-col">
            {isBadgeLoading ? (
              <div className="h-4 w-12 animate-pulse rounded bg-white/10" />
            ) : (
              <>
                <span className="text-sm font-semibold">
                  {formatCompactNumber(badgeCount, 0)}
                </span>
                <span className="text-xs opacity-50">Badges</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Refresh Button */}
      <button
        onClick={refresh}
        disabled={!canRefresh || isRefreshing}
        className={classNames(
          'ml-auto rounded-lg p-2 transition-all',
          'hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed',
          isRefreshing && 'animate-spin'
        )}
        title={canRefresh ? 'Refresh balances' : 'Cooldown active (5s)'}
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </button>
    </div>
  );
}