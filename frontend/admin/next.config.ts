import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@sahyatra/types', '@sahyatra/utils'],
};

export default nextConfig;
