import type { INestApplication } from '@nestjs/common';

/** Configuração comum ao servidor e aos testes e2e. */
export function configurarApp(app: INestApplication) {
  app.setGlobalPrefix('v1', { exclude: ['health'] });
  app.enableCors({
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    allowedHeaders: ['Content-Type', 'X-Player-Id'],
  });
}
