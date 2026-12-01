import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import type { UsuarioAutenticado } from '../interfaces/usuario-autenticado';
import { ApiKeyGuard } from './api-key.guard';

/**
 * Rotas de admin: conta com papel admin (Bearer) ou a chave de API
 * (painel /admin do Next, chamando pela rede interna).
 */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly apiKey: ApiKeyGuard) {}

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request & { user?: UsuarioAutenticado }>();
    if (req.user?.role === 'admin') return true;
    return this.apiKey.canActivate(context);
  }
}
