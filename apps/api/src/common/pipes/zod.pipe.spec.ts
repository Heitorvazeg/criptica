import { palpiteSchema } from '@criptica/shared';
import { AppException } from '../errors/app.exception';
import { ZodPipe } from './zod.pipe';

describe('ZodPipe', () => {
  const pipe = new ZodPipe(palpiteSchema);

  it('deixa passar dados válidos', () => {
    expect(pipe.transform({ guess: 'soldado' })).toEqual({ guess: 'soldado' });
  });

  it('recusa dados inválidos com 400 e code VALIDACAO', () => {
    try {
      pipe.transform({ guess: '' });
      throw new Error('não recusou');
    } catch (e) {
      expect(e).toBeInstanceOf(AppException);
      expect((e as AppException).getStatus()).toBe(400);
      expect((e as AppException).code).toBe('VALIDACAO');
    }
  });
});
