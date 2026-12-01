/** Cabeçalho com o ID anônimo do jogador (UUID gerado no navegador). */
export const CABECALHO_JOGADOR = 'x-player-id';

/** Cabeçalho com a chave das rotas de admin (só o servidor do Next envia). */
export const CABECALHO_API_KEY = 'x-api-key';

/** Validade do access token (JWT). Curto, porque não é revogável. */
export const ACCESS_TTL_SEGUNDOS = 15 * 60;

/** A sessão (refresh) expira depois deste tempo sem uso; cada refresh renova o prazo. */
export const SESSAO_INATIVIDADE_DIAS = 90;

/** Custo do bcrypt. */
export const BCRYPT_CUSTO = 12;

/** Emissor e público do JWT. */
export const JWT_ISSUER = 'criptica-api';
export const JWT_AUDIENCE = 'criptica';
