import { describe, expect, it } from 'vitest';
import { estrelas, hoje, tamanhoResposta } from '../src';

describe('estrelas', () => {
  it('segue a pontuação do guia', () => {
    expect(estrelas('solved', 0, 0)).toBe(3);
    expect(estrelas('solved', 1, 0)).toBe(2);
    expect(estrelas('solved', 0, 1)).toBe(2);
    expect(estrelas('solved', 1, 1)).toBe(1);
    expect(estrelas('solved', 3, 4)).toBe(1);
    expect(estrelas('revealed', 0, 0)).toBe(0);
    expect(estrelas(null, 0, 0)).toBe(0);
  });
});

describe('hoje', () => {
  it('usa o fuso de Brasília, não UTC', () => {
    // 02:30 UTC de 11/12 ainda é 23:30 de 10/12 em São Paulo
    expect(hoje(new Date('2026-12-11T02:30:00Z'))).toBe('2026-12-10');
    expect(hoje(new Date('2026-12-11T03:30:00Z'))).toBe('2026-12-11');
  });
});

describe('tamanhoResposta', () => {
  it('conta só letras', () => {
    expect(tamanhoResposta('Iracema')).toBe(7);
    expect(tamanhoResposta('pé de moleque')).toBe(11);
  });
});
