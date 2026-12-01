'use client';

import type {
  ConteudoDica,
  EstadoPartida,
  EstatisticasDia,
  ItemArquivo,
  LetraRevelada,
  RespostaPalpite,
} from '@criptica/shared';
import { API_PUBLICA } from './config';
import { obterJogadorId } from './jogador';

export class ErroApi extends Error {
  constructor(
    public status: number,
    mensagem: string,
  ) {
    super(mensagem);
  }
}

async function chamar<T>(caminho: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_PUBLICA}${caminho}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Player-Id': obterJogadorId(),
      ...init.headers,
    },
  });
  if (!res.ok) {
    const corpo = (await res.json().catch(() => ({}))) as { message?: string };
    throw new ErroApi(res.status, corpo.message ?? 'Erro na API');
  }
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const post = <T>(caminho: string, corpo?: unknown) =>
  chamar<T>(caminho, { method: 'POST', body: corpo ? JSON.stringify(corpo) : undefined });

export const api = {
  iniciarPartida: (clueNumber: number) => post<EstadoPartida>('/v1/plays', { clueNumber }),
  pedirDegrau: (playId: string) => post<ConteudoDica>(`/v1/plays/${playId}/hint`, { kind: 'step' }),
  pedirLetra: (playId: string) =>
    post<LetraRevelada>(`/v1/plays/${playId}/hint`, { kind: 'letter' }),
  palpitar: (playId: string, guess: string) =>
    post<RespostaPalpite>(`/v1/plays/${playId}/guess`, { guess }),
  revelar: (playId: string) => post<EstadoPartida>(`/v1/plays/${playId}/reveal`),
  estatisticas: (numero: number) => chamar<EstatisticasDia>(`/v1/clues/${numero}/stats`),
  arquivo: (mes: string) => chamar<ItemArquivo[]>(`/v1/archive?month=${mes}`),
  apagarDados: () => chamar<void>('/v1/players/me', { method: 'DELETE' }),
};
