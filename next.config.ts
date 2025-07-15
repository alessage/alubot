import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'marcog340.sg-host.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  env: {
    VOICEFLOW_API_KEY: 'INSERISCI_LA_TUA_CHIAVE_API_QUI',
    VOICEFLOW_PROJECT_ID: 'INSERISCI_IL_TUO_PROJECT_ID_QUI',
    GEMINI_API_KEY: 'INSERISCI_LA_TUA_CHIAVE_API_QUI',
  },
};

export default nextConfig;
