import {
  estrelas,
  tipoPistaSchema,
  type DesempenhoRecorte,
  type EstatisticasJogador,
  type TipoPista,
} from '@criptica/shared';
import { z } from 'zod';

/** O que o perfil precisa de cada partida (com a pista). */
export interface PartidaPerfil {
  outcome: 'solved' | 'revealed' | null;
  hintsUsed: number;
  hintSteps: number[];
  lettersRevealed: number;
  wrongGuesses: number;
  durationMs: number | null;
  fromArchive: boolean;
  startedAt: Date;
  finishedAt: Date | null;
  clue: {
    number: number;
    publishDate: Date | null;
    text: string;
    enumeration: string;
    types: string[];
    difficulty: number;
  };
}

const iso = (d: Date) => d.toISOString().slice(0, 10);

function diaAnterior(dia: string): string {
  const d = new Date(`${dia}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return iso(d);
}

function mediana(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const o = [...xs].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m]! : Math.round((o[m - 1]! + o[m]!) / 2);
}

/**
 * Sequência: dias seguidos com a pista do dia resolvida no próprio dia (arquivo não conta).
 * A atual não quebra só porque hoje ainda não foi resolvida.
 */
export function sequencias(diasResolvidos: string[], hoje: string) {
  const dias = new Set(diasResolvidos);
  let atual = 0;
  let d = dias.has(hoje) ? hoje : diaAnterior(hoje);
  while (dias.has(d)) {
    atual++;
    d = diaAnterior(d);
  }
  let recorde = 0;
  for (const dia of dias) {
    if (dias.has(diaAnterior(dia))) continue; // só começa a contar no início de um trecho
    let n = 0;
    let x = dia;
    while (dias.has(x)) {
      n++;
      const prox = new Date(`${x}T00:00:00Z`);
      prox.setUTCDate(prox.getUTCDate() + 1);
      x = iso(prox);
    }
    recorde = Math.max(recorde, n);
  }
  return { current: atual, best: Math.max(recorde, atual) };
}

function recorte(ps: { estrelas: number; ajudas: number; outcome: string }[]): DesempenhoRecorte {
  const solved = ps.filter((p) => p.outcome === 'solved');
  return {
    played: ps.length,
    solved: solved.length,
    clean: solved.filter((p) => p.ajudas === 0).length,
    avgStars: ps.length ? ps.reduce((s, p) => s + p.estrelas, 0) / ps.length : 0,
  };
}

/** Agrega as partidas do jogador no perfil. */
export function montarPerfil(partidas: PartidaPerfil[], hoje: string): EstatisticasJogador {
  const terminadas = partidas
    .filter((p): p is PartidaPerfil & { outcome: 'solved' | 'revealed' } => !!p.outcome)
    .map((p) => ({
      ...p,
      tipos: z.array(tipoPistaSchema).parse(p.clue.types),
      ajudas: p.hintsUsed + p.lettersRevealed,
      estrelas: estrelas(p.outcome, p.hintsUsed, p.lettersRevealed),
    }));
  const resolvidas = terminadas.filter((p) => p.outcome === 'solved');

  const stars = { '0': 0, '1': 0, '2': 0, '3': 0 };
  for (const p of terminadas) stars[String(p.estrelas) as keyof typeof stars]++;

  const porTipo = new Map<TipoPista, typeof terminadas>();
  for (const p of terminadas)
    for (const t of p.tipos) porTipo.set(t, [...(porTipo.get(t) ?? []), p]);
  const porNivel = new Map<number, typeof terminadas>();
  for (const p of terminadas)
    porNivel.set(p.clue.difficulty, [...(porNivel.get(p.clue.difficulty) ?? []), p]);

  const tempos = resolvidas.map((p) => p.durationMs).filter((x): x is number => x !== null);
  const doDia = resolvidas
    .filter((p) => !p.fromArchive && p.clue.publishDate)
    .map((p) => iso(p.clue.publishDate!));

  const recentes = [...terminadas]
    .sort((a, b) => (b.finishedAt?.getTime() ?? 0) - (a.finishedAt?.getTime() ?? 0))
    .slice(0, 6);
  const primeira = partidas.reduce<Date | null>(
    (m, p) => (!m || p.startedAt < m ? p.startedAt : m),
    null,
  );

  return {
    played: terminadas.length,
    solved: resolvidas.length,
    revealed: terminadas.length - resolvidas.length,
    open: partidas.length - terminadas.length,
    totalStars: terminadas.reduce((s, p) => s + p.estrelas, 0),
    stars,
    avgHelps: resolvidas.length
      ? resolvidas.reduce((s, p) => s + p.ajudas, 0) / resolvidas.length
      : null,
    medianMs: mediana(tempos),
    fastestMs: tempos.length ? Math.min(...tempos) : null,
    wrongGuesses: partidas.reduce((s, p) => s + p.wrongGuesses, 0),
    streak: sequencias(doDia, hoje),
    hintUsage: {
      definition: terminadas.filter((p) => p.hintSteps.includes(1)).length,
      trick: terminadas.filter((p) => p.hintSteps.includes(2)).length,
      fodder: terminadas.filter((p) => p.hintSteps.includes(3)).length,
      letters: terminadas.filter((p) => p.lettersRevealed > 0).length,
    },
    byType: [...porTipo]
      .map(([type, ps]) => ({ type, ...recorte(ps) }))
      .sort((a, b) => b.played - a.played),
    byDifficulty: [...porNivel]
      .map(([difficulty, ps]) => ({ difficulty, ...recorte(ps) }))
      .sort((a, b) => a.difficulty - b.difficulty),
    recent: recentes.map((p) => ({
      number: p.clue.number,
      publishDate: p.clue.publishDate ? iso(p.clue.publishDate) : '',
      text: p.clue.text,
      enumeration: p.clue.enumeration,
      outcome: p.outcome,
      stars: p.estrelas,
      types: p.tipos,
      durationMs: p.durationMs,
    })),
    firstPlayedAt: primeira ? primeira.toISOString() : null,
  };
}
