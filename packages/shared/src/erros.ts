/**
 * Códigos de erro estáveis da API. O front decide o que fazer pelo `code`, nunca pela mensagem.
 * Só acrescente; não renomeie (apps antigos em cache ainda esperam o código velho).
 */
export const CodigosErro = {
  // Pistas
  PISTA_NAO_ENCONTRADA: 'PISTA_NAO_ENCONTRADA',
  SEM_PISTA_HOJE: 'SEM_PISTA_HOJE',
  /** A resposta é usada numa charada de ensino (Como jogar), que mostra a resposta. */
  RESPOSTA_DE_ENSINO: 'RESPOSTA_DE_ENSINO',

  // Partidas
  JOGADOR_INVALIDO: 'JOGADOR_INVALIDO',
  PARTIDA_NAO_ENCONTRADA: 'PARTIDA_NAO_ENCONTRADA',
  PARTIDA_ENCERRADA: 'PARTIDA_ENCERRADA',
  /** Palpite com número errado de letras: recusado e não contado. `detalhes.tamanho` traz o certo. */
  TAMANHO_ERRADO: 'TAMANHO_ERRADO',
  SEM_MAIS_DICAS: 'SEM_MAIS_DICAS',
  SEM_MAIS_LETRAS: 'SEM_MAIS_LETRAS',
  /** Estatísticas do dia só depois de terminar a partida (para não estragar a pista). */
  ESTATISTICA_BLOQUEADA: 'ESTATISTICA_BLOQUEADA',

  // Contas
  EMAIL_EM_USO: 'EMAIL_EM_USO',
  CREDENCIAIS_INVALIDAS: 'CREDENCIAIS_INVALIDAS',
  USUARIO_DESATIVADO: 'USUARIO_DESATIVADO',
  /** Access token vencido: renove com /v1/auth/refresh e repita a requisição. */
  TOKEN_EXPIRADO: 'TOKEN_EXPIRADO',
  /** Refresh recusado: peça login de novo (o progresso local continua no aparelho). */
  SESSAO_INVALIDA: 'SESSAO_INVALIDA',

  // Genéricos (preenchidos pelo filtro quando a exceção não traz code)
  VALIDACAO: 'VALIDACAO',
  NAO_AUTENTICADO: 'NAO_AUTENTICADO',
  PROIBIDO: 'PROIBIDO',
  NAO_ENCONTRADO: 'NAO_ENCONTRADO',
  CONFLITO: 'CONFLITO',
  LIMITE_REQUISICOES: 'LIMITE_REQUISICOES',
  ERRO_INTERNO: 'ERRO_INTERNO',
  INDISPONIVEL: 'INDISPONIVEL',

  /** Emitido pelo Caddy (infra/caddy/Caddyfile), não pela API: 503 durante deploy ou manutenção. */
  EM_MANUTENCAO: 'EM_MANUTENCAO',
} as const;

export type CodigoErro = (typeof CodigosErro)[keyof typeof CodigosErro];

/** Corpo de toda resposta de erro da API. */
export interface RespostaErro {
  statusCode: number;
  code: CodigoErro;
  message: string | string[];
  timestamp: string;
  /** Campos extras do erro (ex.: `tamanho` em TAMANHO_ERRADO, `issues` em VALIDACAO). */
  [detalhe: string]: unknown;
}
