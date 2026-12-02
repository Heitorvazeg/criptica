import { describe, expect, it } from 'vitest';
import { ANATOMIA, EXEMPLOS_POR_TIPO, RESPOSTAS_DE_ENSINO, TREINOS } from '../src/exemplos';
import { normalizar } from '../src/normalizar';

const comTrechos = [ANATOMIA, ...TREINOS];
const todos = [...comTrechos, ...Object.values(EXEMPLOS_POR_TIPO)];
const palavraInteira = (texto: string, span: string) =>
  new RegExp(`(?<!\\p{L})${span.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(
    texto,
  );

describe('charadas de ensino', () => {
  it.each(todos.map((c) => [c.resposta, c] as const))('%s bate com a enumeração', (_, c) => {
    const total = c.enumeracao.match(/\d+/g)!.reduce((s, n) => s + Number(n), 0);
    expect(normalizar(c.resposta)).toHaveLength(total);
  });

  it.each(comTrechos.map((c) => [c.resposta, c] as const))(
    '%s tem cada trecho como palavra inteira',
    (_, c) => {
      for (const t of c.trechos) expect(palavraInteira(c.texto, t.span)).toBe(true);
    },
  );

  it('as respostas já estão normalizadas (é o que o seed compara)', () => {
    for (const r of RESPOSTAS_DE_ENSINO) expect(r).toBe(normalizar(r));
  });
});
