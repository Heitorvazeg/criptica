import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CodigosErro } from '@criptica/shared';
import type { Request } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { AppException } from '../../common/errors/app.exception';
import { CABECALHO_API_KEY } from '../auth.constants';

/** Chave de API das rotas de admin. Só o servidor do Next envia (o Caddy bloqueia /v1/admin de fora). */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const esperada = this.config.get<string>('ADMIN_API_KEY');
    const recebida = ctx.switchToHttp().getRequest<Request>().headers[CABECALHO_API_KEY];
    const negar = () => AppException.naoAutenticado(CodigosErro.NAO_AUTENTICADO, 'Acesso restrito');
    if (!esperada || typeof recebida !== 'string') throw negar();
    const a = Buffer.from(esperada);
    const b = Buffer.from(recebida);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw negar();
    return true;
  }
}
