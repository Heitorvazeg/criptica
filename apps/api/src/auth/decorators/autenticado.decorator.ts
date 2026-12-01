import { SetMetadata } from '@nestjs/common';

export const AUTENTICADO_KEY = 'autenticado';

/**
 * A rota exige login (Authorization: Bearer). Sem ele, as rotas continuam abertas ao
 * jogador anônimo: o token, se vier, só identifica a conta.
 */
export const Autenticado = () => SetMetadata(AUTENTICADO_KEY, true);
