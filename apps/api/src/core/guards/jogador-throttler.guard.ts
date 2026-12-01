import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CABECALHO_JOGADOR } from '../../auth/auth.constants';

/**
 * Limite por jogador + IP. Nas rotas de conta, só por IP: trocar o X-Player-Id
 * não pode abrir um balde novo de tentativas de senha.
 * O IP só é usado em memória, nunca vai para o banco nem para o log.
 */
@Injectable()
export class JogadorThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const ip = String(req.ip ?? '');
    if (String(req.url ?? '').includes('/auth/')) return `auth|${ip}`;
    const headers = (req.headers ?? {}) as Record<string, string | undefined>;
    return `${headers[CABECALHO_JOGADOR] ?? '-'}|${ip}`;
  }
}
