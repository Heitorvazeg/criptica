import { describe, expect, it } from 'vitest';
import { normalizar } from '../src';

describe('normalizar', () => {
  it('ignora caixa, hífen e espaço', () => {
    expect(normalizar('Guarda-chuva')).toBe('GUARDACHUVA');
    expect(normalizar('guarda chuva')).toBe('GUARDACHUVA');
    expect(normalizar('GUARDACHUVA')).toBe('GUARDACHUVA');
  });

  it('remove acentos e cedilha', () => {
    expect(normalizar('América')).toBe('AMERICA');
    expect(normalizar('Ação')).toBe('ACAO');
    expect(normalizar('pé de moleque')).toBe('PEDEMOLEQUE');
  });

  it('remove apóstrofos e pontuação', () => {
    expect(normalizar("d'água!")).toBe('DAGUA');
  });
});
