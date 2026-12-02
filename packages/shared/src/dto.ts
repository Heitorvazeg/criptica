import type { Marcacao, TipoPista } from './schemas';

/** Pista como o navegador recebe antes de terminar: nunca tem resposta nem trocas. */
export interface PistaPublica {
  id: number;
  number: number;
  publishDate: string;
  text: string;
  enumeration: string;
  difficulty: number;
  author: string;
}

/** Conteúdo de um degrau da escada de dicas. */
export type ConteudoDica =
  | { step: 1; spans: string[] }
  | { step: 2; spans: string[]; types: TipoPista[]; text: string }
  | { step: 3; spans: { span: string; becomes?: string }[]; text: string };

export interface LetraRevelada {
  position: number;
  letter: string;
}

/** Resultado final: só sai da API quando a partida termina. */
export interface ResultadoPartida {
  answer: string;
  annotations: Marcacao[];
  explanation: string;
  types: TipoPista[];
  stars: number;
  /** As três dicas completas, para o "Jogar de novo" no navegador (a resposta já saiu). */
  hints: ConteudoDica[];
}

export interface EstadoPartida {
  playId: string;
  clueNumber: number;
  length: number;
  hints: ConteudoDica[];
  letters: LetraRevelada[];
  wrongGuesses: number;
  outcome: 'solved' | 'revealed' | null;
  fromArchive: boolean;
  result: ResultadoPartida | null;
}

export type RespostaPalpite =
  { correct: false; wrongGuesses: number } | { correct: true; state: EstadoPartida };

export interface ItemArquivo {
  number: number;
  publishDate: string;
  stars: number | null;
  outcome: 'solved' | 'revealed' | null;
}

export interface EstatisticasDia {
  players: number;
  solved: number;
  revealed: number;
  avgHints: number | null;
  medianMs: number | null;
  stars: Record<'0' | '1' | '2' | '3', number>;
  topWrong: { guess: string; count: number }[];
  refreshedAt: string;
}

/** Desempenho do jogador em um recorte (tipo de truque ou nível). */
export interface DesempenhoRecorte {
  played: number;
  solved: number;
  /** Resolvidas sem nenhuma ajuda. */
  clean: number;
  /** Média de estrelas nas partidas terminadas. */
  avgStars: number;
}

/** Perfil do jogador: tudo o que ele já jogou, agregado (GET /v1/players/me/stats). */
export interface EstatisticasJogador {
  /** Partidas terminadas (resolvidas ou reveladas). */
  played: number;
  solved: number;
  revealed: number;
  /** Partidas abertas que ainda não terminaram. */
  open: number;
  totalStars: number;
  stars: Record<'0' | '1' | '2' | '3', number>;
  /** Média de ajudas nas resolvidas. */
  avgHelps: number | null;
  medianMs: number | null;
  fastestMs: number | null;
  wrongGuesses: number;
  streak: { current: number; best: number };
  /** Em quantas partidas cada dica foi aberta. */
  hintUsage: { definition: number; trick: number; fodder: number; letters: number };
  byType: (DesempenhoRecorte & { type: TipoPista })[];
  byDifficulty: (DesempenhoRecorte & { difficulty: number })[];
  recent: {
    number: number;
    publishDate: string;
    text: string;
    enumeration: string;
    outcome: 'solved' | 'revealed';
    stars: number;
    types: TipoPista[];
    durationMs: number | null;
  }[];
  firstPlayedAt: string | null;
}
