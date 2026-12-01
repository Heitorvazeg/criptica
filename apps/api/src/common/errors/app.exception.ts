import { HttpException, HttpStatus } from '@nestjs/common';
import type { CodigoErro } from '@criptica/shared';

/**
 * Exceção com `code` estável (códigos em packages/shared/src/erros.ts).
 * `detalhes` vai no corpo da resposta, ao lado de `code` e `message`.
 */
export class AppException extends HttpException {
  constructor(
    readonly code: CodigoErro,
    message: string,
    status: HttpStatus,
    readonly detalhes?: Record<string, unknown>,
  ) {
    super({ code, message, ...detalhes }, status);
  }

  static invalido(code: CodigoErro, message: string, detalhes?: Record<string, unknown>) {
    return new AppException(code, message, HttpStatus.BAD_REQUEST, detalhes);
  }

  static naoAutenticado(code: CodigoErro, message: string) {
    return new AppException(code, message, HttpStatus.UNAUTHORIZED);
  }

  static proibido(code: CodigoErro, message: string) {
    return new AppException(code, message, HttpStatus.FORBIDDEN);
  }

  static naoEncontrado(code: CodigoErro, message: string) {
    return new AppException(code, message, HttpStatus.NOT_FOUND);
  }

  static conflito(code: CodigoErro, message: string, detalhes?: Record<string, unknown>) {
    return new AppException(code, message, HttpStatus.CONFLICT, detalhes);
  }

  /** Regra de negócio violada (422). */
  static regra(code: CodigoErro, message: string, detalhes?: Record<string, unknown>) {
    return new AppException(code, message, HttpStatus.UNPROCESSABLE_ENTITY, detalhes);
  }
}
