import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';
import { timingSafeEqual } from 'node:crypto';

/** Protege /v1/admin com chave de API. Só o servidor do Next chama essas rotas. */
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(ctx: ExecutionContext): boolean {
    const esperada = this.config.get<string>('ADMIN_API_KEY');
    const recebida = ctx.switchToHttp().getRequest<Request>().headers['x-api-key'];
    if (!esperada || typeof recebida !== 'string') throw new UnauthorizedException();
    const a = Buffer.from(esperada);
    const b = Buffer.from(recebida);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new UnauthorizedException();
    return true;
  }
}
