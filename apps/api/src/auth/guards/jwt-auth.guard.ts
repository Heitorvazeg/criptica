import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { CodigosErro } from '@criptica/shared';
import type { Request } from 'express';
import { AppException } from '../../common/errors/app.exception';
import { PrismaService } from '../../database/prisma.service';
import { AUTENTICADO_KEY } from '../decorators/autenticado.decorator';
import { PAPEIS_KEY } from '../decorators/papeis.decorator';
import type { JwtPayload, UsuarioAutenticado } from '../interfaces/usuario-autenticado';

/**
 * Guard global. Login é opcional no jogo: sem token, a requisição segue anônima.
 * Com token, ele precisa ser válido, e o usuário é conferido no banco a cada requisição
 * (desativar a conta ou trocar a senha vale na hora). Rotas com @Autenticado ou @Papeis
 * exigem o token.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;
    const req = context.switchToHttp().getRequest<Request & { user?: UsuarioAutenticado }>();
    const alvos = [context.getHandler(), context.getClass()];
    const exige =
      this.reflector.getAllAndOverride<boolean>(AUTENTICADO_KEY, alvos) ||
      !!this.reflector.getAllAndOverride<string[]>(PAPEIS_KEY, alvos)?.length;

    const token = extrairBearer(req.headers.authorization);
    if (!token) {
      if (exige)
        throw AppException.naoAutenticado(CodigosErro.NAO_AUTENTICADO, 'Faça login para continuar');
      return true;
    }

    let payload: JwtPayload;
    try {
      payload = await this.jwt.verifyAsync<JwtPayload>(token);
    } catch (err) {
      if (err instanceof TokenExpiredError) {
        throw AppException.naoAutenticado(CodigosErro.TOKEN_EXPIRADO, 'Token expirado');
      }
      throw AppException.naoAutenticado(CodigosErro.NAO_AUTENTICADO, 'Token inválido');
    }

    const usuario = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, active: true, credentialVersion: true },
    });
    if (!usuario || !usuario.active || usuario.credentialVersion !== payload.cv) {
      throw AppException.naoAutenticado(CodigosErro.SESSAO_INVALIDA, 'Sessão encerrada');
    }

    req.user = { id: usuario.id, email: usuario.email, role: usuario.role };
    return true;
  }
}

function extrairBearer(header?: string): string | undefined {
  return header?.startsWith('Bearer ') ? header.slice(7) : undefined;
}
