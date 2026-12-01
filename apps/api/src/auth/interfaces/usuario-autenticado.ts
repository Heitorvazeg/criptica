import type { PapelConta } from '@criptica/shared';

/** O que o JwtAuthGuard põe em `req.user` (sempre lido do banco, não só do token). */
export interface UsuarioAutenticado {
  id: string;
  email: string;
  role: PapelConta;
}

/** Claims do access token. `cv` = versão da credencial (troca de senha invalida o token). */
export interface JwtPayload {
  sub: string;
  role: PapelConta;
  cv: number;
  exp?: number;
}
