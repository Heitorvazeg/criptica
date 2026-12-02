import { describe, expect, it } from 'vitest';
import type { EstatisticasJogador } from '../src/dto';
import { feedbackJogador } from '../src/feedback';

const base: EstatisticasJogador = {
  played: 0,
  solved: 0,
  revealed: 0,
  open: 0,
  totalStars: 0,
  stars: { '0': 0, '1': 0, '2': 0, '3': 0 },
  avgHelps: null,
  medianMs: null,
  fastestMs: null,
  wrongGuesses: 0,
  streak: { current: 0, best: 0 },
  hintUsage: { definition: 0, trick: 0, fodder: 0, letters: 0 },
  byType: [],
  byDifficulty: [],
  recent: [],
  firstPlayedAt: null,
};

describe('feedbackJogador', () => {
  it('sem partidas, convida a jogar', () => {
    expect(feedbackJogador(base)[0]?.titulo).toBe('Primeira charada');
  });

  it('aponta o tipo forte e o tipo a treinar', () => {
    const f = feedbackJogador({
      ...base,
      played: 5,
      solved: 4,
      revealed: 1,
      byType: [
        { type: 'anagrama', played: 3, solved: 3, clean: 3, avgStars: 3 },
        { type: 'homofono', played: 2, solved: 1, clean: 0, avgStars: 0.5 },
      ],
    });
    expect(f.map((x) => x.titulo)).toEqual(
      expect.arrayContaining(['Craque em anagrama', 'Homófono ainda pega você']),
    );
  });

  it('nunca passa de 4 frases', () => {
    const f = feedbackJogador({
      ...base,
      played: 10,
      solved: 2,
      revealed: 8,
      stars: { '0': 8, '1': 0, '2': 0, '3': 2 },
      streak: { current: 4, best: 4 },
      hintUsage: { definition: 0, trick: 0, fodder: 0, letters: 9 },
      byType: [
        { type: 'anagrama', played: 3, solved: 3, clean: 3, avgStars: 3 },
        { type: 'homofono', played: 7, solved: 0, clean: 0, avgStars: 0 },
      ],
    });
    expect(f.length).toBeLessThanOrEqual(4);
  });
});
