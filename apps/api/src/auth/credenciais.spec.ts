import {
  conferirSenha,
  FORMATO_TOKEN_OPACO,
  gerarTokenOpaco,
  hashSenha,
  hashToken,
} from './credenciais';

describe('credenciais', () => {
  it('gera token opaco de 64 hex e hash diferente dele', () => {
    const t = gerarTokenOpaco();
    expect(t).toMatch(FORMATO_TOKEN_OPACO);
    expect(hashToken(t)).not.toBe(t);
    expect(hashToken(t)).toBe(hashToken(t));
  });

  it('confere a senha certa e recusa a errada ou sem hash', async () => {
    const hash = await hashSenha('senha-boa-123');
    expect(await conferirSenha('senha-boa-123', hash)).toBe(true);
    expect(await conferirSenha('outra', hash)).toBe(false);
    expect(await conferirSenha('senha-boa-123', null)).toBe(false);
  });
});
