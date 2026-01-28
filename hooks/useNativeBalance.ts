import { useBalance, useNetwork, usePublicClient } from 'wagmi';
import { Address } from 'wagmi';
import { useQuery } from '@tanstack/react-query';
import { useMemo, useState, useCallback, useEffect } from 'react';

// Simple price API (can replace with your preferred provider)
const fetchTokenPrice = async (symbol: string): Promise<number> => {
  try {
    // Map chain symbols to CoinGecko IDs
    const symbolMap: Record<string, string> = {
      ETH: 'ethereum',
      BNB: 'binancecoin',
      MATIC: 'matic-network',
    };
    
    const id = symbolMap[symbol] || 'ethereum';
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`
    );
    const data = await response.json();
    return data[id]?.usd || 0;
  } catch (error) {
    console.error('Failed to fetch token price:', error);
    return 0;
  }
};

export function useNativeBalance(address?: Address) {
  const { chain } = useNetwork();
  const publicClient = usePublicClient();
  const [lastRefresh, setLastRefresh] = useState<number>(Date.now());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [manualBalance, setManualBalance] = useState<string | null>(null);
  
  // CRITICAL FIX: Only fetch if we have both address AND chain
  const shouldFetch = Boolean(address && chain?.id);
  
  const { data, isLoading, isError, refetch, error } = useBalance({
    address: address,
    chainId: chain?.id,
    watch: true,
    enabled: shouldFetch,
    // Add cacheTime to prevent stale data
    cacheTime: 2000,
    staleTime: 1000,
  });

  // Fallback: Manually fetch balance if useBalance fails
  useEffect(() => {
    if (isError && shouldFetch && address && publicClient) {
      console.log('🔄 Attempting manual balance fetch due to error...');
      
      publicClient
        .getBalance({ address })
        .then((balance) => {
          console.log('✅ Manual balance fetch successful:', balance.toString());
          // Convert to ETH (18 decimals)
          const formatted = (Number(balance) / 1e18).toString();
          setManualBalance(formatted);
        })
        .catch((err) => {
          console.error('❌ Manual balance fetch also failed:', err);
          setManualBalance(null);
        });
    }
  }, [isError, shouldFetch, address, publicClient]);

  console.log('🔍 Balance Debug:', {
    address,
    chainId: chain?.id,
    chainName: chain?.name,
    rawBalance: data?.value?.toString(),
    formatted: data?.formatted,
    symbol: data?.symbol,
    decimals: data?.decimals,
    isLoading,
    isError,
    shouldFetch,
    error: error?.message,
    manualBalance,
    publicClientExists: !!publicClient,
  });

  // Get the correct symbol based on chain
  const symbol = useMemo(() => {
    if (data?.symbol) return data.symbol;
    
    const chainSymbolMap: Record<number, string> = {
      1: 'ETH',
      56: 'BNB',
      97: 'BNB',
      137: 'MATIC',
      80001: 'MATIC',
      59144: 'ETH',
      59140: 'ETH',
    };
    
    return chain?.id ? chainSymbolMap[chain.id] || 'ETH' : 'ETH';
  }, [data?.symbol, chain?.id]);

  // Fetch USD price - only when we have a valid symbol
  const { data: usdPrice } = useQuery(
    ['token_price', symbol],
    () => fetchTokenPrice(symbol),
    {
      enabled: shouldFetch && !!symbol,
      staleTime: 60000,
      refetchInterval: 60000,
    }
  );

  const formattedBalance = useMemo(() => {
    // Use manual balance as fallback
    const balanceToUse = data?.formatted || manualBalance;
    if (!balanceToUse) return '0.0000';
    return parseFloat(balanceToUse).toFixed(4);
  }, [data?.formatted, manualBalance]);

  const usdValue = useMemo(() => {
    const balanceToUse = data?.formatted || manualBalance;
    if (!balanceToUse || !usdPrice) return 0;
    return parseFloat(balanceToUse) * usdPrice;
  }, [data?.formatted, manualBalance, usdPrice]);

  const refresh = useCallback(async () => {
    if (!shouldFetch) return;
    
    const now = Date.now();
    const cooldown = 5000;
    
    if (now - lastRefresh < cooldown) {
      return;
    }

    setIsRefreshing(true);
    setManualBalance(null); // Reset manual balance
    await refetch();
    setLastRefresh(now);
    
    setTimeout(() => {
      setIsRefreshing(false);
    }, 500);
  }, [lastRefresh, refetch, shouldFetch]);

  const canRefresh = Date.now() - lastRefresh >= 5000;

  // Consider it an error only if both methods failed
  const hasError = isError && !manualBalance && shouldFetch;

  return {
    balance: formattedBalance,
    symbol,
    usdValue,
    isLoading: isLoading || (!data && !manualBalance && shouldFetch),
    isError: hasError,
    isRefreshing,
    canRefresh,
    refresh,
    raw: data,
  };
}