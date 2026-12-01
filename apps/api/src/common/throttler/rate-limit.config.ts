import type { ThrottlerModuleOptions } from '@nestjs/throttler';

/**
 * Limites globais por jogador + IP (atrás do Caddy, TRUST_PROXY dá o IP real).
 * - short: rajada de várias chamadas juntas ao abrir uma tela (20/s);
 * - medium: uso normal (120/min);
 * - long: teto por hora (2.000/h).
 * Rotas sensíveis têm limites próprios: palpites (play.controller) e login/cadastro (auth.controller).
 */
export const configLimites: ThrottlerModuleOptions = {
  throttlers: [
    { name: 'short', ttl: 1_000, limit: 20 },
    { name: 'medium', ttl: 60_000, limit: 120 },
    { name: 'long', ttl: 3_600_000, limit: 2_000 },
  ],
  // Os testes e2e disparam dezenas de requisições por segundo
  skipIf: () => process.env.NODE_ENV === 'test',
};
