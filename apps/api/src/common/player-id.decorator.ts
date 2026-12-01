import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { playerIdSchema } from '@criptica/shared';
import type { Request } from 'express';

export const CABECALHO_JOGADOR = 'x-player-id';

/**
 * ID anônimo do jogador, vindo do cabeçalho X-Player-Id.
 * É identificação, não autenticação: serve para histórico e estatística.
 */
export const PlayerId = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest<Request>();
  const r = playerIdSchema.safeParse(req.headers[CABECALHO_JOGADOR]);
  if (!r.success) throw new BadRequestException('Cabeçalho X-Player-Id ausente ou inválido');
  return r.data;
});
