import { configureChains } from 'wagmi';
import { bsc, bscTestnet, mainnet, polygon, linea, lineaTestnet } from 'wagmi/chains';
import { publicProvider } from 'wagmi/providers/public';
import { alchemyProvider } from 'wagmi/providers/alchemy';
import { infuraProvider } from 'wagmi/providers/infura';
import { MetaMaskConnector } from 'wagmi/connectors/metaMask';
import { InjectedConnector } from 'wagmi/connectors/injected';
import { WalletConnectConnector } from 'wagmi/connectors/walletConnect';
import { ParticleAuthConnector } from './particalAuth';
import { PARTICLE_APP_ID, PARTICLE_CLIENT_KEY, PARTICLE_PROJECT_ID } from '@/constants';

// Get API keys from env
const INFURA_API_KEY = process.env.NEXT_PUBLIC_INFURA_API_KEY;
const ALCHEMY_API_KEY = process.env.NEXT_PUBLIC_ALCHEMY_API_KEY;

// Build providers array
const buildProviders = () => {
  const providers: any[] = [];

  if (INFURA_API_KEY) {
    providers.push(infuraProvider({ apiKey: INFURA_API_KEY }));
  }

  if (ALCHEMY_API_KEY) {
    providers.push(alchemyProvider({ apiKey: ALCHEMY_API_KEY }));
  }

  providers.push(publicProvider());

  return providers;
};

export const { chains, publicClient, webSocketPublicClient } = configureChains(
  [mainnet, bsc, bscTestnet, polygon, linea, lineaTestnet],
  buildProviders() as any,
);

export const metaMaskConnector = new MetaMaskConnector({ chains });

export const walletConnectConnector = new WalletConnectConnector({
  chains,
  options: { projectId: 'af716327386d5071687fc3727a00e321' },
});

export const bitKeepConnector = new InjectedConnector({
  chains,
  options: {
    name: 'BitKeep',
    getProvider: () => {
      if (typeof window !== 'undefined') {
        return window.bitkeep?.ethereum;
      }
    },
    shimDisconnect: true,
  },
});

export const particleAuthConnector = new ParticleAuthConnector({
  options: {
    projectId: PARTICLE_PROJECT_ID,
    clientKey: PARTICLE_CLIENT_KEY,
    appId: PARTICLE_APP_ID,
  },
});

export const tokenPocketConnector = new InjectedConnector({
  chains,
  options: {
    name: 'TokenPocket',
    getProvider: () => {
      if (typeof window !== 'undefined' && window.ethereum?.isTokenPocket) {
        return window.ethereum;
      }
    },
    shimDisconnect: true,
  },
});