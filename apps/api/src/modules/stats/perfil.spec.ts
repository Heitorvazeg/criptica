import { montarPerfil, sequencias, type PartidaPerfil } from './perfil';

describe('sequencias', () => {
  it('conta a atual a partir de ontem se hoje ainda não foi resolvida', () => {
    expect(sequencias(['2026-12-01', '2026-11-30'], '2026-12-02')).toEqual({ current: 2, best: 2 });
  });
  it('acha o recorde em um trecho antigo', () => {
    const dias = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-12-02'];
    expect(sequencias(dias, '2026-12-02')).toEqual({ current: 1, best: 3 });
  });
});

const partida = (o: Partial<PartidaPerfil>): PartidaPerfil => ({
  outcome: 'solved',
  hintsUsed: 0,
  hintSteps: [],
  lettersRevealed: 0,
  wrongGuesses: 0,
  durationMs: 60_000,
  fromArchive: false,
  startedAt: new Date('2026-12-01T10:00:00Z'),
  finishedAt: new Date('2026-12-01T10:01:00Z'),
  clue: {
    number: 1,
    publishDate: new Date('2026-12-01T00:00:00Z'),
    text: 'Amor bagunçado na capital italiana',
    enumeration: '(4)',
    types: ['anagrama'],
    difficulty: 1,
  },
  ...o,
});

describe('montarPerfil', () => {
  it('agrega estrelas, dicas e tipos', () => {
    const p = montarPerfil(
      [
        partida({}),
        partida({
          hintsUsed: 2,
          hintSteps: [3, 1],
          clue: { ...partida({}).clue, number: 2, types: ['homofono'] },
        }),
        partida({ outcome: 'revealed', clue: { ...partida({}).clue, number: 3 } }),
        partida({ outcome: null }),
      ],
      '2026-12-02',
    );
    expect(p).toMatchObject({ played: 3, solved: 2, revealed: 1, open: 1, totalStars: 4 });
    expect(p.stars).toEqual({ '0': 1, '1': 1, '2': 0, '3': 1 });
    expect(p.hintUsage).toEqual({ definition: 1, trick: 0, fodder: 1, letters: 0 });
    expect(p.byType.find((t) => t.type === 'anagrama')).toMatchObject({
      played: 2,
      solved: 1,
      clean: 1,
    });
  });
});
