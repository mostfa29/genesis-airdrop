import { useQuery } from '@tanstack/react-query';
import { Address } from 'wagmi';
import { GraphQLClient } from 'graphql-request';
import { useContract } from './useContract';
import { badgeABI, bridgeABI } from '@/abis';
import { BADGE_BRIDGE_ADDRESS, BADGE_BRIDGE_ADDRESS_BSC, BADGE_BRIDGE_ADDRESS_BSC_OLD, BADGE_BRIDGE_ADDRESS_OLD } from '@/constants/addresses';
import { polygon } from 'wagmi/chains';
import { GalxeBadge } from '@/constants';
import { fetchPowerLevel } from '@/lib/api-nest';

const nftQuery = `
    query($address: String!) {   
        user(addr: $address) {
          address
          galxeBadges{
            chainId   
            image      
            galxeCampaign {
              cid           
              stringId      
              name          
              rarity        
              campaignType  
            }
            contractAddress  
            tokenId    
          }
        }
      }
    `;

const historyQuery = `
    query($address: String!) {   
        user(addr: $address) {
          bridgeTxs {
            hash   
            chainId  
            timestamp   
            galxeBadges{   
              tokenId   
              image  
              galxeCampaign {
                cid
                name
                stringId
              }
            }
          }
        }
      }
    `;

const PowerLevelQuery = `
    query($address: String!) {   
        user(addr: $address) {
          badgePL
        }
      }
    `;

// ============ TYPE DEFINITIONS ============

export type NFTQueryResult = {
  user: {
    address: string;
    galxeBadges: GalxeBadge[];
  };
};

export type BridgeTxs = {
  chainId: string;
  hash: string;
  timestamp: number;
  galxeBadges: GalxeBadge[];
};

export type HistoryResult = {
  user: {
    bridgeTxs: BridgeTxs[];
  };
};

export type PowerLevelResult = {
  user: {
    badgePL: number;
  };
};

// ============ GRAPHQL CLIENT ============

const client = new GraphQLClient('https://badge-api.p12.games/graphql');

// ============ HOOKS ============

export const useBadgeNFT = (address?: Address) => {
  return useQuery<NFTQueryResult | null>(
    ['fetch_badge_nft', address], 
    async () => {
      if (!address) return null;
      const variables = {
        address: address,
      };
      const data = await client.request<NFTQueryResult>(nftQuery, variables);
      return data;
    },
    {
      enabled: !!address,
    }
  );
};

export const useBadgeHistory = (address?: Address) => {
  return useQuery<HistoryResult | null>(
    ['fetch_badge_history', address], 
    async () => {
      if (!address) return null;
      const variables = {
        address: address,
      };
      const data = await client.request<HistoryResult>(historyQuery, variables);
      return data;
    },
    {
      enabled: !!address,
    }
  );
};

export const usePowerLevel = (address?: Address) => {
  return useQuery<PowerLevelResult | null>(
    ['fetch_power_level', address], 
    async () => {
      if (!address) return null;
      const variables = {
        address: address,
      };
      const data = await client.request<PowerLevelResult>(PowerLevelQuery, variables);
      return data;
    },
    {
      enabled: !!address,
    }
  );
};

export function useNFTContract({ token, chainId }: { token?: Address; chainId?: number }) {
  return useContract(token, badgeABI, chainId);
}

export function useBridgeContract({ chainId }: { chainId?: number }) {
  const address = chainId === polygon.id ? BADGE_BRIDGE_ADDRESS : BADGE_BRIDGE_ADDRESS_BSC;
  return useContract(address, bridgeABI, chainId);
}

export const useFetchPowerLevel = (address?: Address) => {
  return useQuery(['fetch_power_level_2', address], () => fetchPowerLevel(address), {
    select: (data) => data.data,
    enabled: !!address,
  });
};