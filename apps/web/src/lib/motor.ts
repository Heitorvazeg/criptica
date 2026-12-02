import {
  estrelas,
  normalizar,
  type ConteudoDica,
  type DegrauDica,
  type EstadoPartida,
  type LetraRevelada,
  type PistaPublica,
  type RespostaPalpite,
  type ResultadoPartida,
} from '@criptica/shared';
import { api } from './api-cliente';

/** O que a tela de jogo precisa para jogar: a API de verdade ou o modo "jogar de novo". */
export interface Motor {
  iniciar(): Promise<EstadoPartida>;
  palpitar(playId: string, guess: string): Promise<RespostaPalpite>;
  dica(playId: string, step: DegrauDica): Promise<ConteudoDica>;
  letra(playId: string): Promise<LetraRevelada>;
  revelar(playId: string): Promise<EstadoPartida>;
}

export const motorApi = (pista: PistaPublica): Motor => ({
  iniciar: () => api.iniciarPartida(pista.number),
  palpitar: (id, guess) => api.palpitar(id, guess),
  dica: (id, step) => api.pedirDica(id, step),
  letra: (id) => api.pedirLetra(id),
  revelar: (id) => api.revelar(id),
});

/**
 * "Jogar de novo": a partida inteira roda no navegador, a partir do resultado da partida
 * já terminada (resposta, marcações e as três dicas). Nada vai para a API: não vale
 * estrelas, não mexe na sequência nem nas estatísticas, e some ao recarregar a página.
 */
export function motorLocal(pista: PistaPublica, r: ResultadoPartida): Motor {
  const resposta = normalizar(r.answer);
  const estado: EstadoPartida = {
    playId: 'jogar-de-novo',
    clueNumber: pista.number,
    length: resposta.length,
    hints: [],
    letters: [],
    wrongGuesses: 0,
    outcome: null,
    fromArchive: true,
    result: null,
  };
  const fechar = (outcome: 'solved' | 'revealed'): EstadoPartida => {
    estado.outcome = outcome;
    estado.result = {
      ...r,
      stars: estrelas(outcome, estado.hints.length, estado.letters.length),
    };
    return { ...estado };
  };

  return {
    iniciar: async () => ({ ...estado }),
    palpitar: async (_id, guess) => {
      if (normalizar(guess) === resposta) return { correct: true, state: fechar('solved') };
      estado.wrongGuesses++;
      return { correct: false, wrongGuesses: estado.wrongGuesses };
    },
    dica: async (_id, step) => {
      const d = r.hints.find((h) => h.step === step)!;
      if (!estado.hints.some((h) => h.step === step)) estado.hints.push(d);
      return d;
    },
    letra: async () => {
      // Mesma regra da API: revela da esquerda para a direita
      const position = estado.letters.length;
      if (position >= resposta.length) throw new Error('Todas as letras já foram reveladas.');
      const l = { position, letter: resposta[position]! };
      estado.letters.push(l);
      return l;
    },
    revelar: async () => fechar('revealed'),
  };
}
