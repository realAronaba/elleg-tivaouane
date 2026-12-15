import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  serverExternalPackages: ['pg'],
  // Inscription à l'annuaire : jusqu'à 3 photos de 2 Mo.
  experimental: { serverActions: { bodySizeLimit: '8mb' } },
};

export default nextConfig;
