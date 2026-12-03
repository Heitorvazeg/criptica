'use client';

import type {
  Cadastro,
  CodigoErro,
  ConteudoDica,
  DegrauDica,
  EstadoPartida,
  EstatisticasDia,
  EstatisticasJogador,
  ItemArquivo,
  LetraRevelada,
  Login,
  RespostaErro,
  RespostaPalpite,
  RespostaSessao,
  UsuarioPublico,
} from '@criptica/shared';
import { API_PUBLICA } from './config';
import { obterJogadorId } from './jogador';
import { lerSessao, limparSessao, salvarSessao } from './sessao';

export class ErroApi extends Error {
  constructor(
    public status: number,
    public code: CodigoErro | undefined,
    mensagem: string,
    public corpo: Partial<RespostaErro> = {},
  ) {
    super(mensagem);
  }
}

/** `base` vazia = mesma origem (rotas do próprio Next, como as do painel admin). */
async function bruto(
  caminho: string,
  init: RequestInit,
  token?: string,
  base: string = API_PUBLICA,
): Promise<Response> {
  return fetch(`${base}${caminho}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Player-Id': obterJogadorId(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });
}

async function paraErro(res: Response): Promise<ErroApi> {
  const corpo = (await res.json().catch(() => ({}))) as Partial<RespostaErro>;
  const msg = Array.isArray(corpo.message) ? corpo.message.join('. ') : corpo.message;
  return new ErroApi(res.status, corpo.code, msg ?? 'Erro na API', corpo);
}

/** Uma renovação por vez, mesmo com várias chamadas vencendo juntas. */
let renovando: Promise<string | null> | null = null;

function renovarToken(): Promise<string | null> {
  renovando ??= (async () => {
    const sessao = lerSessao();
    if (!sessao) return null;
    const res = await bruto('/v1/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: sessao.refreshToken }),
    });
    if (!res.ok) {
      // refresh recusado: volta a ser anônimo (o progresso continua na conta)
      if (res.status === 401) limparSessao();
      return null;
    }
    const nova = (await res.json()) as RespostaSessao;
    salvarSessao(nova);
    return nova.accessToken;
  })().finally(() => {
    renovando = null;
  });
  return renovando;
}

async function tokenAtual(): Promise<string | undefined> {
  const sessao = lerSessao();
  if (!sessao) return undefined;
  if (Date.now() < sessao.expiraEm) return sessao.accessToken;
  return (await renovarToken()) ?? undefined;
}

async function chamar<T>(
  caminho: string,
  init: RequestInit = {},
  base: string = API_PUBLICA,
): Promise<T> {
  let res = await bruto(caminho, init, await tokenAtual(), base);
  if (res.status === 401 && lerSessao()) {
    const erro = await paraErro(res.clone());
    if (erro.code === 'TOKEN_EXPIRADO') {
      const novo = await renovarToken();
      res = await bruto(caminho, init, novo ?? undefined, base);
    } else if (erro.code === 'SESSAO_INVALIDA') {
      limparSessao();
      res = await bruto(caminho, init, undefined, base);
    }
  }
  if (!res.ok) throw await paraErro(res);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const post = <T>(caminho: string, corpo?: unknown) =>
  chamar<T>(caminho, { method: 'POST', body: corpo ? JSON.stringify(corpo) : undefined });

export const api = {
  iniciarPartida: (clueNumber: number) => post<EstadoPartida>('/v1/plays', { clueNumber }),
  pedirDica: (playId: string, step: DegrauDica) =>
    post<ConteudoDica>(`/v1/plays/${playId}/hint`, { kind: 'step', step }),
  pedirLetra: (playId: string) =>
    post<LetraRevelada>(`/v1/plays/${playId}/hint`, { kind: 'letter' }),
  palpitar: (playId: string, guess: string) =>
    post<RespostaPalpite>(`/v1/plays/${playId}/guess`, { guess }),
  revelar: (playId: string) => post<EstadoPartida>(`/v1/plays/${playId}/reveal`),
  estatisticas: (numero: number) => chamar<EstatisticasDia>(`/v1/clues/${numero}/stats`),
  arquivo: (mes: string) => chamar<ItemArquivo[]>(`/v1/archive?month=${mes}`),
  perfil: () => chamar<EstatisticasJogador>('/v1/players/me/stats'),
  apagarDados: () => chamar<void>('/v1/players/me', { method: 'DELETE' }),
};

/** Conta. Cadastro e login mandam o X-Player-Id: o progresso do aparelho vai junto. */
export const conta = {
  async cadastrar(dados: Cadastro) {
    salvarSessao(await post<RespostaSessao>('/v1/auth/signup', dados));
  },
  async entrar(dados: Login) {
    salvarSessao(await post<RespostaSessao>('/v1/auth/login', dados));
  },
  eu: () => chamar<UsuarioPublico>('/v1/auth/me'),
  async sair() {
    const sessao = lerSessao();
    limparSessao();
    if (sessao) {
      await bruto('/v1/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken: sessao.refreshToken }),
      }).catch(() => undefined);
    }
  },
};

/** Charada como o painel admin lista (com a resposta). */
export interface PistaAdmin {
  number: number;
  publishDate: string | null;
  text: string;
  enumeration: string;
  answer: string;
  difficulty: number;
  status: string;
}

/**
 * Painel admin. Passa pelo servidor do Next (/admin/api/*), porque o Caddy bloqueia /v1/admin
 * de fora. Quem decide o acesso é a API, pelo papel da conta no token.
 */
export const admin = {
  pistas: () => chamar<PistaAdmin[]>('/admin/api/clues', {}, ''),
};
