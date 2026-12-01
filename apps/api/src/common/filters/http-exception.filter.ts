import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { CodigosErro, type CodigoErro, type RespostaErro } from '@criptica/shared';
import type { Response } from 'express';
import { logger } from '../logger/winston.config';

/** `code` padrão quando a exceção não traz um. */
export function codigoPorStatus(status: number): CodigoErro {
  switch (status as HttpStatus) {
    case HttpStatus.BAD_REQUEST:
      return CodigosErro.VALIDACAO;
    case HttpStatus.UNAUTHORIZED:
      return CodigosErro.NAO_AUTENTICADO;
    case HttpStatus.FORBIDDEN:
      return CodigosErro.PROIBIDO;
    case HttpStatus.NOT_FOUND:
      return CodigosErro.NAO_ENCONTRADO;
    case HttpStatus.CONFLICT:
      return CodigosErro.CONFLITO;
    case HttpStatus.TOO_MANY_REQUESTS:
      return CodigosErro.LIMITE_REQUISICOES;
    case HttpStatus.SERVICE_UNAVAILABLE:
      return CodigosErro.INDISPONIVEL;
    default:
      return status >= 500 ? CodigosErro.ERRO_INTERNO : CodigosErro.VALIDACAO;
  }
}

/** Toda resposta de erro sai no formato RespostaErro (packages/shared). */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();
    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const bruto = exception instanceof HttpException ? exception.getResponse() : null;
    const corpo =
      typeof bruto === 'object' && bruto !== null ? (bruto as Record<string, unknown>) : {};

    const message =
      status >= 500
        ? 'Erro interno. Tente novamente.'
        : 'message' in corpo
          ? (corpo.message as string | string[])
          : exception instanceof HttpException
            ? exception.message
            : 'Erro';

    // Campos extras (ex.: `tamanho`, `issues`) vão junto; `error` e `statusCode` do Nest, não.
    const detalhes = Object.fromEntries(
      Object.entries(corpo).filter(
        ([k]) => !['message', 'error', 'statusCode', 'code'].includes(k),
      ),
    );

    if (status >= 500) {
      logger.error('erro_nao_tratado', {
        status,
        erro: exception instanceof Error ? exception.stack : String(exception),
      });
    }

    const resposta: RespostaErro = {
      statusCode: status,
      code: typeof corpo.code === 'string' ? (corpo.code as CodigoErro) : codigoPorStatus(status),
      message,
      ...(status < 500 ? detalhes : {}),
      timestamp: new Date().toISOString(),
    };
    res.status(status).json(resposta);
  }
}
