import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { BCRYPT_CUSTO } from './auth.constants';

/** Refresh token: 32 bytes aleatórios em hex. */
export const FORMATO_TOKEN_OPACO = /^[a-f0-9]{64}$/;

export function gerarTokenOpaco(): string {
  return randomBytes(32).toString('hex');
}

/** O banco guarda só o SHA-256: um vazamento não entrega tokens utilizáveis. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, BCRYPT_CUSTO);
}

/**
 * bcrypt de um valor aleatório, com o mesmo custo: quando o e-mail não existe, a comparação
 * roda assim mesmo e o tempo de resposta não revela quem tem conta.
 */
const HASH_FALSO = '$2b$12$kh9sMRZSqZqO1kCJBHnQhuIEcOAkAMko7.f4EJPITUK/slijb.L3S';

export async function conferirSenha(
  senha: string,
  hash: string | null | undefined,
): Promise<boolean> {
  const confere = await bcrypt.compare(senha, hash ?? HASH_FALSO);
  return confere && !!hash;
}
