import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable, tap } from 'rxjs';
import type { UsuarioAutenticado } from '../../auth/interfaces/usuario-autenticado';
import { logger } from '../logger/winston.config';

/**
 * Uma linha por requisição. Privacidade: sem IP, sem corpo e sem o ID do jogador
 * (o ID da conta aparece quando há login).
 */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') return next.handle();
    const http = context.switchToHttp();
    const req = http.getRequest<Request & { user?: UsuarioAutenticado }>();
    const inicio = Date.now();
    const base = () => ({
      method: req.method,
      // rota com parâmetros (ex.: /v1/plays/:id), não a URL concreta
      rota: (req.route as { path?: string } | undefined)?.path ?? req.path,
      userId: req.user?.id ?? '-',
      ms: Date.now() - inicio,
    });

    return next.handle().pipe(
      tap({
        next: () =>
          logger.info('requisicao', { ...base(), status: http.getResponse<Response>().statusCode }),
        error: (err: { status?: number; message?: string }) =>
          logger.warn('requisicao_erro', {
            ...base(),
            status: err.status ?? 500,
            erro: err.message,
          }),
      }),
    );
  }
}
