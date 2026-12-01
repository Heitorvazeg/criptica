import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { CodigosErro, playerIdSchema } from '@criptica/shared';
import type { Request } from 'express';
import { AppException } from '../../common/errors/app.exception';
import { CABECALHO_JOGADOR } from '../auth.constants';

/** Lê o X-Player-Id, ou `undefined` se ausente ou inválido. */
export function lerPlayerId(req: Request): string | undefined {
  const r = playerIdSchema.safeParse(req.headers[CABECALHO_JOGADOR]);
  return r.success ? r.data : undefined;
}

/**
 * ID anônimo do jogador, vindo do cabeçalho X-Player-Id (obrigatório).
 * É identificação, não autenticação: serve para histórico e estatística.
 */
export const PlayerId = createParamDecorator((_: unknown, ctx: ExecutionContext): string => {
  const id = lerPlayerId(ctx.switchToHttp().getRequest<Request>());
  if (!id) {
    throw AppException.invalido(
      CodigosErro.JOGADOR_INVALIDO,
      'Cabeçalho X-Player-Id ausente ou inválido',
    );
  }
  return id;
});

/** Mesmo cabeçalho, opcional (cadastro e login ligam o jogador do aparelho à conta). */
export const PlayerIdOpcional = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): string | undefined =>
    lerPlayerId(ctx.switchToHttp().getRequest<Request>()),
);
