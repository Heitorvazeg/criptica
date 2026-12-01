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
