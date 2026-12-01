import { BadRequestException } from '@nestjs/common';
import { palpiteSchema } from '@criptica/shared';
import { ZodPipe } from './zod.pipe';

describe('ZodPipe', () => {
  const pipe = new ZodPipe(palpiteSchema);

  it('deixa passar dados válidos', () => {
    expect(pipe.transform({ guess: 'soldado' })).toEqual({ guess: 'soldado' });
  });

  it('recusa dados inválidos com 400', () => {
    expect(() => pipe.transform({ guess: '' })).toThrow(BadRequestException);
  });
});
