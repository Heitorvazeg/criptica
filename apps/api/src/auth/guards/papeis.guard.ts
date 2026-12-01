import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CodigosErro, type PapelConta } from '@criptica/shared';
import { AppException } from '../../common/errors/app.exception';
import { PAPEIS_KEY } from '../decorators/papeis.decorator';
import type { UsuarioAutenticado } from '../interfaces/usuario-autenticado';

/** Guard global: confere @Papeis. Roda depois do JwtAuthGuard (que já exigiu o login). */
@Injectable()
export class PapeisGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const papeis = this.reflector.getAllAndOverride<PapelConta[]>(PAPEIS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!papeis?.length) return true;
    const { user } = context.switchToHttp().getRequest<{ user?: UsuarioAutenticado }>();
    if (!user || !papeis.includes(user.role)) {
      throw AppException.proibido(CodigosErro.PROIBIDO, 'Permissão insuficiente para esta ação');
    }
    return true;
  }
}
