import { describe, expect, it } from 'vitest';
import { cadastroSchema, loginSchema } from '../src';

describe('schemas de conta', () => {
  it('normaliza o e-mail', () => {
    const r = loginSchema.parse({ email: '  Fulana@Exemplo.COM ', password: 'x' });
    expect(r.email).toBe('fulana@exemplo.com');
  });

  it('exige senha com 8 caracteres no cadastro', () => {
    const r = cadastroSchema.safeParse({ name: 'Ana', email: 'a@b.co', password: '1234567' });
    expect(r.success).toBe(false);
  });
});
