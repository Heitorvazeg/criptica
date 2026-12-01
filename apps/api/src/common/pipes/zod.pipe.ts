import { PipeTransform } from '@nestjs/common';
import { CodigosErro } from '@criptica/shared';
import type { ZodType } from 'zod';
import { AppException } from '../errors/app.exception';

/** Valida corpo/query com os schemas Zod do pacote shared (a mesma regra do front). */
export class ZodPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(valor: unknown): T {
    const r = this.schema.safeParse(valor);
    if (!r.success) {
      throw AppException.invalido(CodigosErro.VALIDACAO, 'Dados inválidos', {
        issues: r.error.issues,
      });
    }
    return r.data;
  }
}
