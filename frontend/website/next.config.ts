import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@sahyatra/types',
    '@sahyatra/schemas',
    '@sahyatra/utils',
    '@sahyatra/api-client',
  ],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
