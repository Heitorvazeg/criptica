import { Global, Module } from '@nestjs/common';
import { ApiKeyGuard } from './guards/api-key.guard';

/**
 * Identificação e acesso.
 * - Jogador: ID anônimo no cabeçalho X-Player-Id (@PlayerId). É identificação, não autenticação.
 * - Admin: chave de API no cabeçalho X-Api-Key (ApiKeyGuard).
 */
@Global()
@Module({ providers: [ApiKeyGuard], exports: [ApiKeyGuard] })
export class AuthModule {}
