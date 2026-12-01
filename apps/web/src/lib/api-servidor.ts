import 'server-only';
import type { PistaPublica } from '@criptica/shared';
import { API_INTERNA } from './config';

/**
 * Chamadas feitas na renderização do servidor. Não levam dados do jogador,
 * por isso podem ficar em cache curto (60 s) e ir para a CDN.
 */
async function publico<T>(caminho: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_INTERNA}${caminho}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export const pistaDeHoje = () => publico<PistaPublica>('/v1/clues/today');
export const pistaPorNumero = (n: number) => publico<PistaPublica>(`/v1/clues/${n}`);
