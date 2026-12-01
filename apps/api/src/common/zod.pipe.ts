import { BadRequestException, PipeTransform } from '@nestjs/common';
import type { ZodType } from 'zod';

/** Valida corpo/query com os schemas Zod do pacote shared (a mesma regra do front). */
export class ZodPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(valor: unknown): T {
    const r = this.schema.safeParse(valor);
    if (!r.success) {
      throw new BadRequestException({ message: 'Dados inválidos', issues: r.error.issues });
    }
    return r.data;
  }
}
