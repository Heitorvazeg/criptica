/** Fuso oficial do jogo. "Hoje" é sempre calculado no servidor com ele (plano, API). */
export const FUSO_JOGO = 'America/Sao_Paulo';

/** Data de hoje (AAAA-MM-DD) no fuso do jogo. */
export function hoje(agora: Date = new Date()): string {
  return dataNoFuso(agora);
}

/** Converte um instante na data AAAA-MM-DD do fuso do jogo. */
export function dataNoFuso(instante: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_JOGO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instante);
}

/** Número máximo de degraus na escada de dicas (definição, truque, matéria-prima). */
export const DEGRAUS_DICA = 3;

export type Desfecho = 'solved' | 'revealed' | null;

/**
 * Estrelas de uma partida (guia, seção 5). Cada degrau e cada letra revelada valem 1 ajuda.
 * 0 ajudas = 3, 1 ajuda = 2, 2 ou mais = 1, resposta revelada = 0.
 */
export function estrelas(desfecho: Desfecho, dicasUsadas: number, letrasReveladas: number): number {
  if (desfecho !== 'solved') return 0;
  const ajudas = dicasUsadas + letrasReveladas;
  if (ajudas === 0) return 3;
  if (ajudas === 1) return 2;
  return 1;
}

/** Quantidade de letras de uma resposta, ignorando acentos, hífens e espaços. */
export function tamanhoResposta(resposta: string): number {
  return normalizarTamanho(resposta).length;
}

function normalizarTamanho(s: string): string {
  return s
    .normalize('NFD')
    .replace(/\p{Mn}/gu, '')
    .replace(/[^A-Za-z]/g, '');
}
