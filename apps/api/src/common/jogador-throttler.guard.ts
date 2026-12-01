import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { CABECALHO_JOGADOR } from './player-id.decorator';

/** Limite por jogador e por IP. O IP só é usado em memória, nunca vai para o banco. */
@Injectable()
export class JogadorThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const headers = (req.headers ?? {}) as Record<string, string | undefined>;
    return `${headers[CABECALHO_JOGADOR] ?? '-'}|${String(req.ip ?? '')}`;
  }
}
