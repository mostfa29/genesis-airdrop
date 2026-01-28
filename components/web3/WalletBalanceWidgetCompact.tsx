import React from 'react';
import classNames from 'classnames';
import { useAccount, useNetwork } from 'wagmi';
import { useNativeBalance } from '@/hooks/useNativeBalance';
import { formatCompactNumber, formatUSD } from '@/utils/format';
import { useIsMounted } from '@/hooks/useIsMounted';

interface WalletBalanceWidgetCompactProps {
  className?: string;
}

/**
 * Compact wallet balance widget for header/navbar
 * Shows: Balance + Symbol + USD Value
 */
export default function WalletBalanceWidgetCompact({
  className,
}: WalletBalanceWidgetCompactProps) {
  const isMounted = useIsMounted();
  const { address, isConnected } = useAccount();
  const { chain } = useNetwork();
  const { balance, symbol, usdValue, isLoading, isError } = useNativeBalance(address);

  // CRITICAL: Prevent hydration mismatch by only rendering on client
  if (!isMounted) {
    return null;
  }

  // Don't render if not connected or no chain
  if (!address || !isConnected || !chain) {
    return null;
  }

  // Show skeleton while loading
  if (isLoading) {
    return (
      <div className={classNames('flex items-center gap-3', className)}>
        <div className="h-8 w-20 animate-pulse rounded bg-white/10" />
      </div>
    );
  }

  // Handle error state gracefully
  if (isError) {
    return (
      <div className={classNames('flex items-center gap-1.5 text-xs', className)}>
        <div className="flex items-center gap-1.5 text-yellow-400/80">
          <span className="text-base">⚠️</span>
          <span className="text-xs opacity-70">Balance unavailable</span>
        </div>
      </div>
    );
  }

  const displayBalance = formatCompactNumber(parseFloat(balance), 3);

  return (
    <div className={classNames('flex items-center gap-3 text-xs', className)}>
      {/* Native Token Balance + USD */}
      <div className="flex flex-col items-end gap-0.5">
        {/* Balance with symbol */}
        <div className="flex items-center gap-1.5">
          <span className="font-semibold text-sm">{displayBalance}</span>
          <span className="opacity-60 text-xs">{symbol}</span>
        </div>
        
        {/* USD Value - always shown */}
        <span className="text-[10px] opacity-50">
          {formatUSD(usdValue)}
        </span>
      </div>
    </div>
  );
}
