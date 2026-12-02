import path from 'node:path';
import type { NextConfig } from 'next';

const config: NextConfig = {
  reactStrictMode: true,
  // Imagem Docker enxuta (infra/docker/web.Dockerfile)
  output: 'standalone',
  // No monorepo, o rastreamento de arquivos parte da raiz
  outputFileTracingRoot: path.join(__dirname, '../../'),
  // O lint roda separado (turbo lint), não no build
  eslint: { ignoreDuringBuilds: true },
  // Na interface a pista se chama charada; links antigos continuam funcionando
  async redirects() {
    return [
      { source: '/pista/:numero', destination: '/charada/:numero', permanent: true },
      { source: '/arquivo', destination: '/acervo', permanent: true },
    ];
  },
};

export default config;
