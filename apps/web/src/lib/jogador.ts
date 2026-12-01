const CHAVE = 'criptica:jogador';

/**
 * ID anônimo do jogador: gerado no primeiro acesso e guardado em localStorage
 * e num cookie (o cookie serve às páginas pessoais renderizadas no servidor).
 */
export function obterJogadorId(): string {
  let id: string | null = null;
  try {
    id = localStorage.getItem(CHAVE);
  } catch {
    // modo privado ou armazenamento bloqueado
  }
  if (!id) {
    id = crypto.randomUUID();
    try {
      localStorage.setItem(CHAVE, id);
    } catch {
      // segue só com o cookie
    }
  }
  document.cookie = `${CHAVE}=${id}; path=/; max-age=31536000; samesite=lax`;
  return id;
}

/** Depois de "apagar meus dados": o próximo acesso gera um ID novo. */
export function esquecerJogador(): void {
  try {
    localStorage.removeItem(CHAVE);
  } catch {
    // nada a fazer
  }
  document.cookie = `${CHAVE}=; path=/; max-age=0`;
}

/** Depois do login: o aparelho passa a usar o jogador da conta (histórico em qualquer aparelho). */
export function definirJogadorId(id: string): void {
  try {
    localStorage.setItem(CHAVE, id);
  } catch {
    // segue só com o cookie
  }
  document.cookie = `${CHAVE}=${id}; path=/; max-age=31536000; samesite=lax`;
}
