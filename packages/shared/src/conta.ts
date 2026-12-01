import { z } from 'zod';

/** Papéis de conta. Sem conta, a pessoa joga como jogador anônimo (só o X-Player-Id). */
export const PAPEIS = ['player', 'admin'] as const;
export const papelContaSchema = z.enum(PAPEIS);
export type PapelConta = z.infer<typeof papelContaSchema>;

export const SENHA_MIN = 8;
export const SENHA_MAX = 72; // limite do bcrypt

/** E-mail aparado e em minúsculas: `Fulano@x.com ` e `fulano@x.com` são a mesma conta. */
const emailSchema = z.string().trim().toLowerCase().email('E-mail inválido').max(254);

export const cadastroSchema = z.object({
  name: z.string().trim().min(1, 'Informe um nome').max(60),
  email: emailSchema,
  password: z
    .string()
    .min(SENHA_MIN, `A senha precisa de pelo menos ${SENHA_MIN} caracteres`)
    .max(SENHA_MAX, `A senha pode ter no máximo ${SENHA_MAX} caracteres`),
});
export type Cadastro = z.infer<typeof cadastroSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(SENHA_MAX),
});
export type Login = z.infer<typeof loginSchema>;

export const refreshSchema = z.object({ refreshToken: z.string().regex(/^[a-f0-9]{64}$/) });
export type Refresh = z.infer<typeof refreshSchema>;

export interface UsuarioPublico {
  id: string;
  name: string;
  email: string;
  role: PapelConta;
}

/** Resposta de cadastro, login e refresh. */
export interface RespostaSessao {
  accessToken: string;
  /** Segundos até o access token vencer. */
  expiresIn: number;
  refreshToken: string;
  user: UsuarioPublico;
  /**
   * Jogador ligado à conta. Se for diferente do X-Player-Id enviado, o navegador passa a usar
   * este (assim o histórico da conta aparece em qualquer aparelho).
   */
  playerId: string;
}
