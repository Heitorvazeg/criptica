import { Injectable } from '@nestjs/common';
import type { User } from '@criptica/db';
import { PrismaService } from '../database/prisma.service';
import { SESSAO_INATIVIDADE_DIAS } from './auth.constants';
import { FORMATO_TOKEN_OPACO, gerarTokenOpaco, hashToken } from './credenciais';

const INATIVIDADE_MS = SESSAO_INATIVIDADE_DIAS * 24 * 60 * 60 * 1000;

/**
 * Sessões de login (refresh token). Sem rotação no MVP: o mesmo refresh vale até ser
 * revogado ou ficar SESSAO_INATIVIDADE_DIAS sem uso.
 */
@Injectable()
export class SessoesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Abre uma sessão e devolve o refresh token (o único momento em que ele existe em claro). */
  async criar(userId: string, credentialVersion: number): Promise<string> {
    const token = gerarTokenOpaco();
    await this.prisma.session.create({
      data: {
        userId,
        tokenHash: hashToken(token),
        credentialVersion,
        expiresAt: new Date(Date.now() + INATIVIDADE_MS),
      },
    });
    return token;
  }

  /**
   * Confere o refresh e renova o prazo. Devolve o usuário ou `null` se a sessão não vale mais.
   * Sessão de usuário desativado ou de senha antiga é revogada no caminho.
   */
  async usar(token: string): Promise<User | null> {
    if (!FORMATO_TOKEN_OPACO.test(token ?? '')) return null;
    const sessao = await this.prisma.session.findFirst({
      where: { tokenHash: hashToken(token), revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!sessao) return null;

    const agora = new Date();
    if (!sessao.user.active || sessao.user.credentialVersion !== sessao.credentialVersion) {
      await this.prisma.session.update({ where: { id: sessao.id }, data: { revokedAt: agora } });
      return null;
    }
    await this.prisma.session.update({
      where: { id: sessao.id },
      data: { lastUsedAt: agora, expiresAt: new Date(agora.getTime() + INATIVIDADE_MS) },
    });
    return sessao.user;
  }

  /** Logout: revoga a sessão daquele refresh. Idempotente; refresh desconhecido não é erro. */
  async revogar(token: string): Promise<void> {
    if (!FORMATO_TOKEN_OPACO.test(token ?? '')) return;
    await this.prisma.session.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  /** Revoga todas as sessões do usuário (desativação, troca de senha). */
  async revogarTodas(userId: string): Promise<void> {
    await this.prisma.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }
}
