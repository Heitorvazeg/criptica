import type { INestApplication } from '@nestjs/common';
import type { Express } from 'express';

/** Configuração comum ao servidor e aos testes e2e. */
export function configurarApp(app: INestApplication) {
  app.setGlobalPrefix('v1', { exclude: ['health'] });
  app.enableCors({
    origin: process.env.WEB_URL ?? 'http://localhost:3000',
    allowedHeaders: ['Content-Type', 'X-Player-Id', 'Authorization'],
  });
  // Atrás do Caddy: o IP real do cliente vem em X-Forwarded-For (usado só no limite de palpites)
  if (process.env.TRUST_PROXY) {
    (app.getHttpAdapter().getInstance() as Express).set(
      'trust proxy',
      Number(process.env.TRUST_PROXY) || true,
    );
  }
}
