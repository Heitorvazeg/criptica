import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UsuarioAutenticado } from '../interfaces/usuario-autenticado';

/** Usuário logado, ou `undefined` em rota aberta sem token. Use com @Autenticado para garantir. */
export const UsuarioAtual = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): UsuarioAutenticado | undefined =>
    ctx.switchToHttp().getRequest<{ user?: UsuarioAutenticado }>().user,
);
