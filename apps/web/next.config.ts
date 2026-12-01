import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // O lint roda separado (turbo lint), não no build
  eslint: { ignoreDuringBuilds: true },
};

export default config;
